/**
 * User Roles
 * 
 * Defines the roles a user can have within an organization.
 * Can be extended to support more granular permissions.
 */
export enum Role {
  Admin = 'ADMIN',       // Organization administrator
  Customer = 'CUSTOMER', // Regular customer/end-user
}
