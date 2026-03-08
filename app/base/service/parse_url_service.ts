export default class ParseUrlService {
  parseUrl(
    request: any,
    currentPage: number,
    lastPage: number
  ): { nextUrl: string | null; prevUrl: string | null } {
    const urlResult: { nextUrl: string | null; prevUrl: string | null } = {
      nextUrl: null,
      prevUrl: null,
    }

    if (!request) return urlResult

    try {
      const fullUrl = request.completeUrl(true)

      if (currentPage < lastPage) {
        urlResult.nextUrl = this.buildUrl(fullUrl, currentPage + 1)
      }
      if (currentPage > 1) {
        urlResult.prevUrl = this.buildUrl(fullUrl, currentPage - 1)
      }
    } catch (e) {
      console.error('URL Parsing Error:', e)
    }

    return urlResult
  }

  private buildUrl(baseUrl: string, page: number): string {
    const url = new URL(baseUrl)
    url.searchParams.set('page', page.toString())
    return url.toString()
  }
}
