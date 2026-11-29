import * as fs from 'node:fs';
import * as path from 'node:path';
import * as ts from 'typescript';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface QueryParamInfo {
  name: string;
  required: boolean;
  example: string;
  description: string;
}

interface RouteInfo {
  controllerName: string;
  methodName: string;
  httpMethod: HttpMethod;
  fullPath: string;
  queryParams: QueryParamInfo[];
  bodyExample: unknown;
  hasBody: boolean;
}

interface ControllerGroup {
  name: string;
  prefix: string;
  routes: RouteInfo[];
}

const HTTP_DECORATORS: Record<string, HttpMethod> = {
  Get: 'GET',
  Post: 'POST',
  Put: 'PUT',
  Patch: 'PATCH',
  Delete: 'DELETE',
};

const ROOT_DIR = process.cwd();
const TSCONFIG_PATH = path.join(ROOT_DIR, 'tsconfig.json');
const OUTPUT_PATH = path.resolve(
  ROOT_DIR,
  process.argv[2] ?? 'insomnia-collection.json',
);

function createProgram(tsconfigPath: string): ts.Program {
  const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (configFile.error) {
    throw new Error(
      ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'),
    );
  }

  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    path.dirname(tsconfigPath),
  );

  return ts.createProgram({
    rootNames: parsed.fileNames,
    options: parsed.options,
  });
}

function getDecorators(node: ts.Node): readonly ts.Decorator[] {
  return ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
}

function getDecoratorName(decorator: ts.Decorator): string | undefined {
  const expr = decorator.expression;
  if (ts.isCallExpression(expr) && ts.isIdentifier(expr.expression)) {
    return expr.expression.text;
  }
  if (ts.isIdentifier(expr)) {
    return expr.text;
  }
  return undefined;
}

function getDecoratorStringArg(decorator: ts.Decorator): string | undefined {
  const expr = decorator.expression;
  if (!ts.isCallExpression(expr) || expr.arguments.length === 0) {
    return undefined;
  }
  const first = expr.arguments[0];
  if (ts.isStringLiteralLike(first)) {
    return first.text;
  }
  return undefined;
}

function joinPaths(...segments: Array<string | undefined>): string {
  const cleaned = segments
    .filter((s): s is string => Boolean(s && s.trim() !== ''))
    .map((s) => s.replace(/^\/+|\/+$/g, ''))
    .filter((s) => s.length > 0);

  return '/' + cleaned.join('/');
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function unwrapNullableType(type: ts.Type): ts.Type {
  if (!type.isUnion()) return type;
  const nonNullable = type.types.filter(
    (t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)),
  );
  if (nonNullable.length === 1) {
    return nonNullable[0];
  }
  if (nonNullable.length > 1) {
    // Prefer string/number literal or first concrete type
    return nonNullable[0];
  }
  return type;
}

function getEnumValues(type: ts.Type, checker: ts.TypeChecker): string[] {
  if (type.isUnion()) {
    const values: string[] = [];
    for (const member of type.types) {
      if (member.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) {
        continue;
      }
      if (member.isStringLiteral()) {
        values.push(member.value);
      } else if (member.isNumberLiteral()) {
        values.push(String(member.value));
      } else {
        const sym = member.getSymbol();
        if (sym) values.push(sym.getName());
      }
    }
    return values;
  }
  const symbol = type.getSymbol();
  if (symbol && symbol.flags & ts.SymbolFlags.Enum) {
    const decl = symbol.valueDeclaration;
    if (decl && ts.isEnumDeclaration(decl)) {
      return decl.members.map((m) => {
        const val = checker.getConstantValue(m);
        if (val !== undefined) return String(val);
        return m.name.getText();
      });
    }
  }
  return [];
}

function getApiPropertyExample(
  declaration: ts.Declaration | undefined,
): unknown {
  if (!declaration) return undefined;
  for (const dec of getDecorators(declaration)) {
    const name = getDecoratorName(dec);
    if (name !== 'ApiProperty' && name !== 'ApiPropertyOptional') continue;
    if (!ts.isCallExpression(dec.expression)) continue;
    const arg = dec.expression.arguments[0];
    if (!arg || !ts.isObjectLiteralExpression(arg)) continue;

    for (const prop of arg.properties) {
      if (
        ts.isPropertyAssignment(prop) &&
        ts.isIdentifier(prop.name) &&
        prop.name.text === 'example'
      ) {
        const init = prop.initializer;
        if (ts.isStringLiteralLike(init)) return init.text;
        if (ts.isNumericLiteral(init)) return Number(init.text);
        if (init.kind === ts.SyntaxKind.TrueKeyword) return true;
        if (init.kind === ts.SyntaxKind.FalseKeyword) return false;
      }
    }
  }
  return undefined;
}

function buildSampleFromType(
  rawType: ts.Type,
  checker: ts.TypeChecker,
  propName = '',
  seen = new Set<ts.Type>(),
): unknown {
  const type = unwrapNullableType(rawType);

  if (seen.has(type)) return null;

  if (type.isStringLiteral()) return type.value;
  if (type.isNumberLiteral()) return type.value;
  if (type.flags & ts.TypeFlags.BooleanLiteral) {
    return checker.typeToString(type) === 'true';
  }

  const enumValues = getEnumValues(type, checker);
  if (enumValues.length > 0) {
    return enumValues[0];
  }

  if (type.flags & ts.TypeFlags.String) {
    return propName ? `exemplo_${propName}` : 'string';
  }
  if (type.flags & ts.TypeFlags.Number) return 1;
  if (type.flags & ts.TypeFlags.Boolean) return true;

  if (checker.isArrayType(type)) {
    const typeArgs = checker.getTypeArguments(type as ts.TypeReference);
    if (typeArgs.length > 0) {
      return [buildSampleFromType(typeArgs[0], checker, propName, seen)];
    }
    return [];
  }

  const typeName = checker.typeToString(type);
  if (typeName === 'Date') {
    return new Date().toISOString();
  }

  if (type.flags & ts.TypeFlags.Object) {
    const props = checker.getPropertiesOfType(type);
    if (props.length > 0) {
      seen.add(type);
      const result: Record<string, unknown> = {};
      for (const prop of props) {
        const decl = prop.valueDeclaration ?? prop.declarations?.[0];
        if (!decl) continue;

        const propType = checker.getTypeOfSymbolAtLocation(prop, decl);
        if (propType.getCallSignatures().length > 0) continue;

        const apiExample = getApiPropertyExample(decl);
        result[prop.getName()] =
          apiExample !== undefined
            ? apiExample
            : buildSampleFromType(propType, checker, prop.getName(), seen);
      }
      seen.delete(type);
      return result;
    }
  }

  return null;
}

function extractRouteParams(
  method: ts.MethodDeclaration,
  checker: ts.TypeChecker,
  rawPath: string,
): {
  resolvedPath: string;
  queryParams: QueryParamInfo[];
  hasBody: boolean;
  bodyExample: unknown;
} {
  let resolvedPath = rawPath;
  const queryParams: QueryParamInfo[] = [];
  let hasBody = false;
  let bodyExample: unknown = undefined;

  for (const param of method.parameters) {
    const paramType = checker.getTypeAtLocation(param);

    for (const dec of getDecorators(param)) {
      const decName = getDecoratorName(dec);
      const argName = getDecoratorStringArg(dec);

      if (decName === 'Param' && argName) {
        const sample =
          paramType.flags & ts.TypeFlags.Number || argName === 'id' ? '1' : argName;
        resolvedPath = resolvedPath.replace(`:${argName}`, sample);
      }

      if (decName === 'Query' && argName) {
        const enumValues = getEnumValues(paramType, checker);
        const required = !param.questionToken && !param.initializer;
        queryParams.push({
          name: argName,
          required,
          example: enumValues[0] ?? 'valor',
          description:
            enumValues.length > 0
              ? `Valores possíveis: ${enumValues.join(', ')}`
              : '',
        });
      }

      if (decName === 'Body') {
        hasBody = true;
        bodyExample = buildSampleFromType(paramType, checker);
      }
    }
  }

  return { resolvedPath, queryParams, hasBody, bodyExample };
}

function extractControllers(program: ts.Program): ControllerGroup[] {
  const checker = program.getTypeChecker();
  const groups: ControllerGroup[] = [];

  for (const sourceFile of program.getSourceFiles()) {
    if (
      sourceFile.isDeclarationFile ||
      !sourceFile.fileName.endsWith('.controller.ts')
    ) {
      continue;
    }

    ts.forEachChild(sourceFile, (node) => {
      if (!ts.isClassDeclaration(node) || !node.name) return;

      const controllerDec = getDecorators(node).find(
        (d) => getDecoratorName(d) === 'Controller',
      );
      if (!controllerDec) return;

      const prefix = getDecoratorStringArg(controllerDec) ?? '';
      const controllerName = node.name.text;
      const routes: RouteInfo[] = [];

      for (const member of node.members) {
        if (!ts.isMethodDeclaration(member) || !ts.isIdentifier(member.name)) {
          continue;
        }

        const httpDec = getDecorators(member).find(
          (d) => (getDecoratorName(d) ?? '') in HTTP_DECORATORS,
        );
        if (!httpDec) continue;

        const decName = getDecoratorName(httpDec)!;
        const httpMethod = HTTP_DECORATORS[decName];
        const subPath = getDecoratorStringArg(httpDec) ?? '';
        const rawPath = joinPaths(prefix, subPath);

        const { resolvedPath, queryParams, hasBody, bodyExample } =
          extractRouteParams(member, checker, rawPath);

        routes.push({
          controllerName,
          methodName: member.name.text,
          httpMethod,
          fullPath: resolvedPath,
          queryParams,
          bodyExample,
          hasBody,
        });
      }

      if (routes.length > 0) {
        groups.push({
          name: controllerName.replace(/Controller$/, '') || controllerName,
          prefix,
          routes,
        });
      }
    });
  }

  return groups;
}

function toInsomniaCollection(groups: ControllerGroup[]) {
  const now = Date.now();
  const workspaceId = 'wrk_nest_api';
  const envId = 'env_nest_api_base';

  const resources: Record<string, unknown>[] = [
    {
      _id: workspaceId,
      parentId: null,
      modified: now,
      created: now,
      name: 'Nest To-Do API',
      description: 'Coleção gerada automaticamente via TypeScript Compiler API',
      scope: 'collection',
      _type: 'workspace',
    },
    {
      _id: envId,
      parentId: workspaceId,
      modified: now,
      created: now,
      name: 'Base Environment',
      data: {
        base_url: 'http://localhost:3000',
      },
      dataPropertyOrder: {
        '&': ['base_url'],
      },
      color: null,
      isPrivate: false,
      metaSortKey: now,
      _type: 'environment',
    },
  ];

  groups.forEach((group, groupIndex) => {
    const folderId = `fld_${slugify(group.name)}`;
    resources.push({
      _id: folderId,
      parentId: workspaceId,
      modified: now,
      created: now,
      name: group.name,
      description: `Rotas de ${group.name}`,
      environment: {},
      environmentPropertyOrder: null,
      metaSortKey: -now + groupIndex * 1000,
      _type: 'request_group',
    });

    group.routes.forEach((route, routeIndex) => {
      const reqId = `req_${slugify(`${route.httpMethod}_${route.fullPath}_${route.methodName}`)}`;
      resources.push({
        _id: reqId,
        parentId: folderId,
        modified: now,
        created: now,
        url: `{{ _.base_url }}${route.fullPath}`,
        name: `${route.httpMethod} ${route.fullPath} (${route.methodName})`,
        description: `${route.controllerName}.${route.methodName}`,
        method: route.httpMethod,
        body: route.hasBody
          ? {
              mimeType: 'application/json',
              text: JSON.stringify(route.bodyExample ?? {}, null, 2),
            }
          : {},
        parameters: route.queryParams.map((q) => ({
          id: `pair_${slugify(q.name)}`,
          name: q.name,
          value: q.example,
          description: q.description,
          disabled: !q.required,
        })),
        headers: route.hasBody
          ? [{ name: 'Content-Type', value: 'application/json' }]
          : [],
        authentication: {},
        metaSortKey: -now + routeIndex * 100,
        isPrivate: false,
        settingStoreCookies: true,
        settingSendCookies: true,
        settingDisableRenderRequestBody: false,
        settingEncodeUrl: true,
        settingRebuildPath: true,
        settingFollowRedirects: 'global',
        _type: 'request',
      });
    });
  });

  return {
    _type: 'export',
    __export_format: 4,
    __export_date: new Date(now).toISOString(),
    __export_source: 'nest-ast-insomnia-generator:1.0.0',
    resources,
  };
}

function main() {
  const program = createProgram(TSCONFIG_PATH);
  const groups = extractControllers(program);
  const collection = toInsomniaCollection(groups);

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(collection, null, 2) + '\n');

  const totalRoutes = groups.reduce((acc, g) => acc + g.routes.length, 0);
  console.log(
    `Coleção gerada em ${path.relative(ROOT_DIR, OUTPUT_PATH)} (${groups.length} grupos, ${totalRoutes} rotas).`,
  );
}

main();
