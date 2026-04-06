import type { QueryConfig, Update } from 'redux-query';

import type {
  AddConsultationRequest,
  AddPrescriptionRequest,
  ApiEnvelope,
  AuthPayload,
  ChatMessage,
  CreateDoctorProfileRequest,
  CreatePatientProfileRequest,
  DeviceToken,
  DoctorProfile,
  LoginRequest,
  MedicalRecord,
  PaginationMeta,
  PaginationQuery,
  PatientProfile,
  Prescription,
  RefreshRequest,
  RegisterDeviceRequest,
  RegisterRequest,
  ScheduleRemindersRequest,
  SendMessageRequest,
  UnregisterDeviceRequest,
  User,
} from '@/services/api/types';
import type { ApiEntitiesState } from '@/services/redux-query/entities';

const replaceValue = <T>(_previous: T, nextValue: T) => nextValue;

const updateStrategies: Update<ApiEntitiesState> = {
  currentUser: replaceValue,
  myPatientProfile: replaceValue,
  selectedPatient: replaceValue,
  myDoctorProfile: replaceValue,
  doctorPatients: replaceValue,
  doctorPatientsMeta: replaceValue,
  activePatientRecords: replaceValue,
  activePatientRecordsMeta: replaceValue,
  activePatientPrescriptions: replaceValue,
  activePatientPrescriptionsMeta: replaceValue,
  activeConversation: replaceValue,
  activeConversationMeta: replaceValue,
  registeredDevice: replaceValue,
};

function authHeaders(accessToken?: string): Record<string, string> {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

function buildPaginationSuffix(query?: PaginationQuery) {
  const params = new URLSearchParams();
  if (query?.page) {
    params.set('page', String(query.page));
  }
  if (query?.limit) {
    params.set('limit', String(query.limit));
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

function toPaginatedEntities<TList>(body: ApiEnvelope<TList, PaginationMeta>, field: keyof ApiEntitiesState) {
  return {
    [field]: body.data,
    [`${String(field)}Meta`]: body.meta ?? null,
  } as Partial<ApiEntitiesState>;
}

export const afyaQueryConfigs = {
  register(payload: RegisterRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/auth/register',
      queryKey: `auth/register/${payload.role}/${payload.phone}`,
      body: payload,
      options: { method: 'POST' },
      transform: (body: ApiEnvelope<AuthPayload>) => ({
        currentUser: body.data?.user ?? null,
      }),
      update: updateStrategies,
    };
  },
  login(payload: LoginRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/auth/login',
      queryKey: `auth/login/${payload.phone}`,
      body: payload,
      options: { method: 'POST' },
      transform: (body: ApiEnvelope<AuthPayload>) => ({
        currentUser: body.data?.user ?? null,
      }),
      update: updateStrategies,
    };
  },
  refresh(payload: RefreshRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/auth/refresh',
      queryKey: 'auth/refresh',
      body: payload,
      options: { method: 'POST' },
      transform: (body: ApiEnvelope<AuthPayload>) => ({
        currentUser: body.data?.user ?? null,
      }),
      update: updateStrategies,
    };
  },
  logout(accessToken: string, refreshToken?: string): QueryConfig<ApiEntitiesState> {
    return {
      url: '/auth/logout',
      queryKey: 'auth/logout',
      body: { refresh_token: refreshToken },
      options: { method: 'POST', headers: authHeaders(accessToken) },
    };
  },
  me(accessToken: string): QueryConfig<ApiEntitiesState> {
    return {
      url: '/users/me',
      queryKey: 'users/me',
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<User>) => ({
        currentUser: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  createPatientProfile(accessToken: string, payload: CreatePatientProfileRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/patients/profile',
      queryKey: 'patients/profile/create',
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<PatientProfile>) => ({
        myPatientProfile: body.data ?? null,
        selectedPatient: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  getMyPatientProfile(accessToken: string): QueryConfig<ApiEntitiesState> {
    return {
      url: '/patients/me',
      queryKey: 'patients/me',
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<PatientProfile>) => ({
        myPatientProfile: body.data ?? null,
        selectedPatient: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  getPatientById(accessToken: string, patientId: string): QueryConfig<ApiEntitiesState> {
    return {
      url: `/patients/${patientId}`,
      queryKey: `patients/${patientId}`,
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<PatientProfile>) => ({
        selectedPatient: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  linkDoctor(accessToken: string, patientId: string): QueryConfig<ApiEntitiesState> {
    return {
      url: `/patients/${patientId}/link-doctor`,
      queryKey: `patients/${patientId}/link-doctor`,
      options: { method: 'POST', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<PatientProfile>) => ({
        selectedPatient: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  createDoctorProfile(accessToken: string, payload: CreateDoctorProfileRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/doctors/profile',
      queryKey: 'doctors/profile/create',
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<DoctorProfile>) => ({
        myDoctorProfile: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  getMyDoctorProfile(accessToken: string): QueryConfig<ApiEntitiesState> {
    return {
      url: '/doctors/me',
      queryKey: 'doctors/me',
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<DoctorProfile>) => ({
        myDoctorProfile: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  listDoctorPatients(accessToken: string, query?: PaginationQuery): QueryConfig<ApiEntitiesState> {
    return {
      url: `/doctors/patients${buildPaginationSuffix(query)}`,
      queryKey: `doctors/patients${buildPaginationSuffix(query)}`,
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<PatientProfile[], PaginationMeta>) =>
        toPaginatedEntities(body, 'doctorPatients'),
      update: updateStrategies,
    };
  },
  addConsultation(accessToken: string, payload: AddConsultationRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/medical/consultations',
      queryKey: `medical/consultations/${payload.patient_id}`,
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
    };
  },
  listPatientRecords(accessToken: string, patientId: string, query?: PaginationQuery): QueryConfig<ApiEntitiesState> {
    return {
      url: `/medical/patients/${patientId}/records${buildPaginationSuffix(query)}`,
      queryKey: `medical/patients/${patientId}/records${buildPaginationSuffix(query)}`,
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<MedicalRecord[], PaginationMeta>) =>
        toPaginatedEntities(body, 'activePatientRecords'),
      update: updateStrategies,
    };
  },
  addPrescription(accessToken: string, payload: AddPrescriptionRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/prescriptions',
      queryKey: `prescriptions/create/${payload.patient_id}`,
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
    };
  },
  scheduleReminders(
    accessToken: string,
    prescriptionId: string,
    payload: ScheduleRemindersRequest
  ): QueryConfig<ApiEntitiesState> {
    return {
      url: `/prescriptions/${prescriptionId}/reminders`,
      queryKey: `prescriptions/${prescriptionId}/reminders`,
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
    };
  },
  listPatientPrescriptions(accessToken: string, patientId: string, query?: PaginationQuery): QueryConfig<ApiEntitiesState> {
    return {
      url: `/prescriptions/patients/${patientId}${buildPaginationSuffix(query)}`,
      queryKey: `prescriptions/patients/${patientId}${buildPaginationSuffix(query)}`,
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<Prescription[], PaginationMeta>) =>
        toPaginatedEntities(body, 'activePatientPrescriptions'),
      update: updateStrategies,
    };
  },
  sendMessage(accessToken: string, payload: SendMessageRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/chat/messages',
      queryKey: `chat/messages/${payload.recipient_id}`,
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
    };
  },
  getConversation(accessToken: string, otherUserId: string, query?: PaginationQuery): QueryConfig<ApiEntitiesState> {
    return {
      url: `/chat/conversations/${otherUserId}${buildPaginationSuffix(query)}`,
      queryKey: `chat/conversations/${otherUserId}${buildPaginationSuffix(query)}`,
      options: { method: 'GET', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<ChatMessage[], PaginationMeta>) =>
        toPaginatedEntities(body, 'activeConversation'),
      update: updateStrategies,
    };
  },
  registerDevice(accessToken: string, payload: RegisterDeviceRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/notifications/devices',
      queryKey: `notifications/devices/${payload.platform}`,
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
      transform: (body: ApiEnvelope<DeviceToken>) => ({
        registeredDevice: body.data ?? null,
      }),
      update: updateStrategies,
    };
  },
  unregisterDevice(accessToken: string, payload: UnregisterDeviceRequest): QueryConfig<ApiEntitiesState> {
    return {
      url: '/notifications/devices/unregister',
      queryKey: 'notifications/devices/unregister',
      body: payload,
      options: { method: 'POST', headers: authHeaders(accessToken) },
    };
  },
};
