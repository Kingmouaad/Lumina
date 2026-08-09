type SnakeToCamelCase<S extends string> = S extends `${infer T}_${infer U}`
  ? `${T}${Capitalize<SnakeToCamelCase<U>>}`
  : S;

export type SnakeToCamel<T> = T extends object
  ? {
      [K in keyof T as SnakeToCamelCase<K & string>]: T[K] extends object
        ? SnakeToCamel<T[K]>
        : T[K];
    }
  : T;

export function snakeToCamelCase(str: string): string {
  return str.replace(/([-_][a-z])/g, (group) =>
    group.toUpperCase().replace("-", "").replace("_", "")
  );
}

export function mapSnakeToCamel<T extends Record<string, any>>(
  obj: T
): SnakeToCamel<T> {
  if (obj === null || typeof obj !== "object") {
    return obj as any;
  }

  if (Array.isArray(obj)) {
    return obj.map((v) => mapSnakeToCamel(v)) as any;
  }

  return Object.keys(obj).reduce((acc, key) => {
    const camelKey = snakeToCamelCase(key);
    acc[camelKey as keyof SnakeToCamel<T>] = mapSnakeToCamel(obj[key]);
    return acc;
  }, {} as SnakeToCamel<T>);
}
