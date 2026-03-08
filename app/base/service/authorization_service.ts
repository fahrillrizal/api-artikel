export default class AuthorizationService {
  static isAdmin(roleCode?: string | null) {
    return roleCode === 'admin'
  }

  static assertOwner(currentUserId: string, ownerId: string, message: string) {
    if (currentUserId !== ownerId) {
      const error: any = new Error(message)
      error.status = 403
      throw error
    }
  }

  static assertOwnerOrAdmin(
    currentUserId: string,
    ownerId: string,
    roleCode: string | null | undefined,
    message: string
  ) {
    const owner = currentUserId === ownerId
    const admin = this.isAdmin(roleCode)

    if (!owner && !admin) {
      const error: any = new Error(message)
      error.status = 403
      throw error
    }
  }
}