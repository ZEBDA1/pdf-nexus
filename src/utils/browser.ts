export function bounded<T>(operation: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    operation.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

/** Chrome gates file: URLs behind a toggle; Firefox has no such API and relies on host permissions. */
export async function fileSchemeAccessAllowed(): Promise<boolean> {
  return chrome.extension?.isAllowedFileSchemeAccess
    ? chrome.extension.isAllowedFileSchemeAccess()
    : true;
}
