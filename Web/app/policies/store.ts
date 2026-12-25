import type {
  PolicyName,
  PermissionId,
  UserTypeValue,
  PolicyRequirement,
  PolicyDefinition,
} from "./types";
import { Permissions, UserTypes } from "./types";

function hasPermission(permissionId: PermissionId): PolicyRequirement {
  return { type: "hasPermission", permissionId };
}

function hasAnyPermission(...permissionIds: PermissionId[]): PolicyRequirement {
  return { type: "hasAnyPermission", permissionIds };
}

function hasUserType(value: UserTypeValue): PolicyRequirement {
  return { type: "hasUserType", value };
}

function hasAnyUserType(...values: UserTypeValue[]): PolicyRequirement {
  return { type: "hasAnyUserType", values };
}

function isAdm(): PolicyRequirement {
  return { type: "isAdm" };
}

/**
 * Central policy store - mirrors backend policies with UI-specific additions
 */
export const Policies: Record<PolicyName, PolicyDefinition> = {
  // Home
  AccessHomePage: {
    description: "Acessar a página inicial",
    requirements: [],
  },
  GetAttendance: {
    description: "Ver frequência média das turmas na home",
    requirements: [
      hasUserType(UserTypes.Manager),
    ],
  },
  GetLowestAttendanceClasses: {
    description: "Ver turmas com menor frequência na home",
    requirements: [
      hasUserType(UserTypes.Manager),
    ],
  },
  GetPendingAttendance: {
    description: "Ver chamadas pendentes na home",
    requirements: [
      hasUserType(UserTypes.Manager),
    ],
  },
  GetLowestGradeClasses: {
    description: "Ver turmas com menor nota média na home",
    requirements: [
      hasUserType(UserTypes.Manager),
    ],
  },
  GetStudentsAtRisk: {
    description: "Ver alunos em risco de reprovação na home",
    requirements: [
      hasUserType(UserTypes.Manager),
    ],
  },

  // Campi
  AccessCampiPage: {
    description: "Acessar a página de campi",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCampi),
    ],
  },
  CreateCampus: {
    description: "Criar novos campi",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCampi),
    ],
  },
  UpdateCampus: {
    description: "Editar campi",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCampi),
    ],
  },
  GetCampusOpeningHours: {
    description: "Ver os horários de funcionamento de um campus",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCampi),
    ],
  },
  UpdateCampusOpeningHours: {
    description: "Editar os horários de funcionamento de um campus",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCampi),
    ],
  },

  // Disciplines
  AccessDisciplinesPage: {
    description: "Acessar a página de disciplinas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageDisciplines),
    ],
  },
  CreateDiscipline: {
    description: "Criar novas disciplinas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageDisciplines),
    ],
  },
  UpdateDiscipline: {
    description: "Editar disciplinas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageDisciplines),
    ],
  },

  // Courses
  AccessCoursesPage: {
    description: "Acessar a página de cursos",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourses),
    ],
  },
  CreateCourse: {
    description: "Criar novos cursos",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourses),
    ],
  },
  UpdateCourse: {
    description: "Editar cursos",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourses),
    ],
  },

  // CourseCurriculums
  AccessCourseCurriculumsPage: {
    description: "Acessar a página de grades curriculares",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourseCurriculums),
    ],
  },
  CreateCourseCurriculum: {
    description: "Criar novas grades curriculares",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourseCurriculums),
    ],
  },

  // Periods
  GetAcademicPeriods: {
    description: "Ver os períodos acadêmicos da instituição",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManagePeriods),
    ],
  },
  CreateAcademicPeriod: {
    description: "Criar novos períodos acadêmicos",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManagePeriods),
    ],
  },

  // Enrollments
  GetEnrollmentPeriods: {
    description: "Ver os períodos de matrícula da instituição",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManagePeriods),
    ],
  },
  CreateEnrollmentPeriod: {
    description: "Criar novos períodos de matrícula",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManagePeriods),
    ],
  },

  // CourseOfferings
  AccessCourseOfferingsPage: {
    description: "Acessar a página de ofertas de curso",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourseOfferings),
    ],
  },
  CreateCourseOffering: {
    description: "Criar novas ofertas de curso",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCourseOfferings),
    ],
  },

  // Classes
  AccessClassesPage: {
    description: "Acessar a página de turmas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  CreateClass: {
    description: "Criar novas turmas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  UpdateClassTeachers: {
    description: "Definir os professores de uma turma",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  UpdateClassSchedules: {
    description: "Definir os horários de uma turma",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  UpdateClassClassrooms: {
    description: "Definir as salas de uma turma",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  ReleaseClassForEnrollment: {
    description: "Liberar turmas para matrícula",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  StartClass: {
    description: "Iniciar turmas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  FinalizeClass: {
    description: "Finalizar turmas",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClasses),
    ],
  },
  GetTeacherClass: {
    description: "Ver os detalhes de uma turma que leciona",
    requirements: [
      hasUserType(UserTypes.Teacher),
    ],
  },
  GetStudentClass: {
    description: "Ver os detalhes de uma turma em que está matriculado",
    requirements: [
      hasUserType(UserTypes.Student),
    ],
  },

  // Classrooms
  AccessClassroomsPage: {
    description: "Acessar a página de salas de aula",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClassrooms),
    ],
  },
  GetClassroom: {
    description: "Ver os detalhes de uma sala de aula",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClassrooms),
    ],
  },
  CreateClassroom: {
    description: "Criar novas salas de aula",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClassrooms),
    ],
  },
  UpdateClassroom: {
    description: "Editar salas de aula",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageClassrooms),
    ],
  },

  // Teachers
  AccessTeachersPage: {
    description: "Acessar a página de professores",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageTeachers),
    ],
  },
  CreateTeacher: {
    description: "Cadastrar novos professores",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageTeachers),
    ],
  },

  // Students
  AccessStudentsPage: {
    description: "Acessar a página de alunos",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageStudents),
    ],
  },
  CreateStudent: {
    description: "Cadastrar novos alunos",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageStudents),
    ],
  },

  // Security
  AccessSecurityPage: {
    description: "Acessar a página de segurança",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasAnyPermission(Permissions.ManageRoles, Permissions.ManageSso, Permissions.ManageTwoFactor),
    ],
  },
  AccessRolesPage: {
    description: "Acessar a aba de perfis de acesso",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageRoles),
    ],
  },
  CreateRole: {
    description: "Criar novos perfis de acesso",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageRoles),
    ],
  },
  UpdateRole: {
    description: "Editar perfis de acesso",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageRoles),
    ],
  },
  AccessSsoPage: {
    description: "Acessar a aba de configurações SSO",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageSso),
    ],
  },
  CreateSsoConfiguration: {
    description: "Criar configurações SSO",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageSso),
    ],
  },
  UpdateSsoConfiguration: {
    description: "Editar configurações SSO",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageSso),
    ],
  },
  VerifySsoDomain: {
    description: "Verificar a posse de domínios do SSO via DNS",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageSso),
    ],
  },
  AccessTwoFactorEnforcementPage: {
    description: "Acessar a aba de obrigatoriedade de 2FA",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageTwoFactor),
    ],
  },
  GetTwoFactorEnforcement: {
    description: "Ver a obrigatoriedade de 2FA dos perfis",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageTwoFactor),
    ],
  },
  SetTwoFactorEnforcement: {
    description: "Definir a obrigatoriedade de 2FA dos perfis",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageTwoFactor),
    ],
  },

  // Webhooks
  AccessWebhooksPage: {
    description: "Acessar a página de webhooks",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },
  GetWebhookSubscription: {
    description: "Ver inscrição de webhook",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },
  GetWebhookSubscriptions: {
    description: "Listar inscrições de webhook",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },
  CreateWebhookSubscription: {
    description: "Criar inscrições de webhook",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },
  UpdateWebhookSubscription: {
    description: "Editar inscrições de webhook",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },
  UpdateWebhookSubscriptionRetryConfigs: {
    description: "Editar configurações de retentativa de webhooks",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },
  RetryWebhookCall: {
    description: "Reenviar chamadas de webhook",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageWebhooks),
    ],
  },

  // Notifications
  AccessNotificationsPage: {
    description: "Acessar a página de notificações",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageNotifications),
    ],
  },
  GetInstitutionNotifications: {
    description: "Listar notificações da instituição",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageNotifications),
    ],
  },

  // Agenda
  AccessAgendaPage: {
    description: "Acessar a página de agenda",
    requirements: [
      hasAnyUserType(UserTypes.Teacher, UserTypes.Student),
    ],
  },

  // CurrentClasses
  GetTeacherCurrentClasses: {
    description: "Ver as turmas atuais do professor",
    requirements: [
      hasUserType(UserTypes.Teacher),
    ],
  },
  GetStudentCurrentClasses: {
    description: "Ver as turmas atuais do aluno",
    requirements: [
      hasUserType(UserTypes.Student),
    ],
  },

  AccessMyClassesPage: {
    description: "Acessar a lista das próprias turmas",
    requirements: [
      hasAnyUserType(UserTypes.Teacher, UserTypes.Student),
    ],
  },

  // Calendar
  AccessCalendarPage: {
    description: "Acessar a página de calendário acadêmico",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCalendar),
    ],
  },
  GetCalendar: {
    description: "Ver o calendário acadêmico",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCalendar),
    ],
  },
  CreateCalendarDay: {
    description: "Customizar dias do calendário acadêmico",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCalendar),
    ],
  },
  UpdateCalendarDay: {
    description: "Editar dias customizados do calendário acadêmico",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageCalendar),
    ],
  },

  // Institutions
  AccessConfigsPage: {
    description: "Acessar a página de configurações da instituição",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageInstitutionConfig),
    ],
  },
  GetInstitutionConfig: {
    description: "Ver as configurações da instituição",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageInstitutionConfig),
    ],
  },
  SetupInstitutionConfig: {
    description: "Editar as configurações da instituição",
    requirements: [
      hasUserType(UserTypes.Manager),
      hasPermission(Permissions.ManageInstitutionConfig),
    ],
  },

  // Frequencies
  AccessFrequenciesPage: {
    description: "Acessar a página de frequência",
    requirements: [
      hasUserType(UserTypes.Student),
    ],
  },

  // Documents
  AccessDocumentsPage: {
    description: "Acessar a página de documentos",
    requirements: [
      hasUserType(UserTypes.Student),
    ],
  },
  GetEnrollmentProofs: {
    description: "Ver os comprovantes de matrícula emitidos",
    requirements: [
      hasUserType(UserTypes.Student),
    ],
  },
  GenerateEnrollmentProof: {
    description: "Emitir comprovantes de matrícula",
    requirements: [
      hasUserType(UserTypes.Student),
    ],
  },

  // Admin
  AccessAdminInstitutionsPage: {
    description: "Acessar a página de instituições do adm",
    requirements: [
      isAdm(),
    ],
  },
  GetAdminInstitutions: {
    description: "Listar as instituições de todos os tenants",
    requirements: [
      isAdm(),
    ],
  },
  AccessAdminDomainEventsPage: {
    description: "Acessar a página de eventos de domínio do adm",
    requirements: [
      isAdm(),
    ],
  },
  GetAdminDomainEvents: {
    description: "Listar os eventos de domínio de todos os tenants",
    requirements: [
      isAdm(),
    ],
  },
};

export function getPolicy(name: PolicyName): PolicyDefinition {
  return Policies[name];
}

export function getPolicyNames(): PolicyName[] {
  return Object.keys(Policies) as PolicyName[];
}
