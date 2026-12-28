export type TestCheck = <T>(module: string, name: string, operation: () => Promise<T>) => Promise<T>

export type RunIndependently = (module: string, name: string, operation: () => Promise<unknown>) => Promise<void>
