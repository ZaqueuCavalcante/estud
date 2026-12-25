/**
 * Permission IDs aligned with backend EstudPermissions
 */
export const Permissions = {
  // Identity
  ManageRoles: 0,
  ManageSso: 1,
  ManageTwoFactor: 2,

  // Institutions
  ManageInstitutionConfig: 100,

  // Campi
  ManageCampi: 200,

  // Disciplines
  ManageDisciplines: 300,

  // Courses
  ManageCourses: 400,

  // Teachers
  ManageTeachers: 500,

  // Students
  ManageStudents: 600,

  // Periods
  ManagePeriods: 700,

  // CourseCurriculums
  ManageCourseCurriculums: 800,

  // CourseOfferings
  ManageCourseOfferings: 900,

  // Classes
  ManageClasses: 1000,

  // Webhooks
  ManageWebhooks: 1100,

  // Notifications
  ManageNotifications: 1200,

  // Classrooms
  ManageClassrooms: 1300,

  // Calendar
  ManageCalendar: 1400,
} as const

export type PermissionId = typeof Permissions[keyof typeof Permissions]

/**
 * User type values aligned with backend UserType enum
 */
export const UserTypes = {
  Manager: 'Manager',
  Teacher: 'Teacher',
  Student: 'Student',
} as const

export type UserTypeValue = typeof UserTypes[keyof typeof UserTypes]

/**
 * Requires a specific permission
 */
export interface HasPermissionRequirement {
  type: 'hasPermission'
  permissionId: PermissionId
}

/**
 * Requires any of the specified permissions (OR)
 */
export interface HasAnyPermissionRequirement {
  type: 'hasAnyPermission'
  permissionIds: PermissionId[]
}

/**
 * Requires a specific user type
 */
export interface HasUserTypeRequirement {
  type: 'hasUserType'
  value: UserTypeValue
}

/**
 * Requires any of the specified user types (OR)
 */
export interface HasAnyUserTypeRequirement {
  type: 'hasAnyUserType'
  values: UserTypeValue[]
}

/**
 * Requires the user to be an Estud adm (claim `adm` no backend)
 */
export interface IsAdmRequirement {
  type: 'isAdm'
}

export type PolicyRequirement
  = | HasPermissionRequirement
    | HasAnyPermissionRequirement
    | HasUserTypeRequirement
    | HasAnyUserTypeRequirement
    | IsAdmRequirement

/**
 * Definition of a policy
 */
export interface PolicyDefinition {
  description: string
  requirements: PolicyRequirement[]
}

/**
 * All available policy names
 */
export type PolicyName
  // Home
  = | 'AccessHomePage'
    | 'GetAttendance'
    | 'GetLowestAttendanceClasses'
    | 'GetPendingAttendance'
    | 'GetLowestGradeClasses'
    | 'GetStudentsAtRisk'
  // Campi
    | 'AccessCampiPage'
    | 'CreateCampus'
    | 'UpdateCampus'
    | 'GetCampusOpeningHours'
    | 'UpdateCampusOpeningHours'
  // Disciplines
    | 'AccessDisciplinesPage'
    | 'CreateDiscipline'
    | 'UpdateDiscipline'
  // Courses
    | 'AccessCoursesPage'
    | 'CreateCourse'
    | 'UpdateCourse'
  // CourseCurriculums
    | 'AccessCourseCurriculumsPage'
    | 'CreateCourseCurriculum'
  // Periods
    | 'GetAcademicPeriods'
    | 'CreateAcademicPeriod'
  // Enrollments
    | 'GetEnrollmentPeriods'
    | 'CreateEnrollmentPeriod'
  // CourseOfferings
    | 'AccessCourseOfferingsPage'
    | 'CreateCourseOffering'
  // Teachers
    | 'AccessTeachersPage'
    | 'CreateTeacher'
  // Students
    | 'AccessStudentsPage'
    | 'CreateStudent'
  // Classes
    | 'AccessClassesPage'
    | 'CreateClass'
    | 'UpdateClassTeachers'
    | 'UpdateClassSchedules'
    | 'UpdateClassClassrooms'
    | 'ReleaseClassForEnrollment'
    | 'StartClass'
    | 'FinalizeClass'
    | 'GetTeacherClass'
    | 'GetStudentClass'
    | 'GetTeacherCurrentClasses'
    | 'GetStudentCurrentClasses'
    | 'AccessMyClassesPage'
  // Classrooms
    | 'AccessClassroomsPage'
    | 'GetClassroom'
    | 'CreateClassroom'
    | 'UpdateClassroom'
  // Security
    | 'AccessSecurityPage'
    | 'AccessRolesPage'
    | 'CreateRole'
    | 'UpdateRole'
    | 'AccessSsoPage'
    | 'CreateSsoConfiguration'
    | 'UpdateSsoConfiguration'
    | 'VerifySsoDomain'
    | 'AccessTwoFactorEnforcementPage'
    | 'GetTwoFactorEnforcement'
    | 'SetTwoFactorEnforcement'
  // Webhooks
    | 'AccessWebhooksPage'
    | 'GetWebhookSubscription'
    | 'GetWebhookSubscriptions'
    | 'CreateWebhookSubscription'
    | 'UpdateWebhookSubscription'
    | 'UpdateWebhookSubscriptionRetryConfigs'
    | 'RetryWebhookCall'
  // Notifications
    | 'AccessNotificationsPage'
    | 'GetInstitutionNotifications'
  // Agenda
    | 'AccessAgendaPage'
  // Calendar
    | 'AccessCalendarPage'
    | 'GetCalendar'
    | 'CreateCalendarDay'
    | 'UpdateCalendarDay'
  // Institutions
    | 'AccessConfigsPage'
    | 'GetInstitutionConfig'
    | 'SetupInstitutionConfig'
  // Frequencies
    | 'AccessFrequenciesPage'
  // Documents
    | 'AccessDocumentsPage'
    | 'GetEnrollmentProofs'
    | 'GenerateEnrollmentProof'
  // Admin
    | 'AccessAdminInstitutionsPage'
    | 'GetAdminInstitutions'
    | 'AccessAdminDomainEventsPage'
    | 'GetAdminDomainEvents'
