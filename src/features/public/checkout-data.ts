export type CheckoutSearch = Record<string, string | string[] | undefined>;
export function queryValue(search: CheckoutSearch, key: string) {
	const value = search[key];
	return typeof value === "string" ? value : undefined;
}
