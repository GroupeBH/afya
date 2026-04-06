import {
  authRequestFailed,
  authRequestStarted,
  clearSession,
  currentUserLoaded,
  sessionEnded,
  sessionEstablished,
} from '@/features/auth/auth-slice';
import type {
  AddConsultationRequest,
  AddPrescriptionRequest,
  AuthPayload,
  ChatMessage,
  CreateDoctorProfileRequest,
  CreatePatientProfileRequest,
  DoctorProfile,
  LoginRequest,
  MedicalRecord,
  PaginationMeta,
  PatientProfile,
  Prescription,
  RefreshRequest,
  RegisterRequest,
  ScheduleRemindersRequest,
  SendMessageRequest,
  User,
} from '@/services/api/types';
import { afyaQueryConfigs } from '@/services/redux-query/query-configs';
import {
  executeMutation,
  executeRequest,
  getErrorMessage,
  unwrapEnvelopeData,
  unwrapEnvelopeMeta,
} from '@/services/redux-query/runtime';
import type { AppDispatch } from '@/store';

type PaginatedResult<T> = {
  items: T;
  meta?: PaginationMeta;
};

export async function registerWithReduxQuery(dispatch: AppDispatch, payload: RegisterRequest) {
  dispatch(authRequestStarted());

  try {
    const result = await executeMutation(dispatch, afyaQueryConfigs.register(payload));
    const authPayload = unwrapEnvelopeData<AuthPayload>(result, 'Impossible de creer le compte.');
    dispatch(sessionEstablished(authPayload));
    return authPayload;
  } catch (error) {
    const message = getErrorMessage(error, 'Impossible de creer le compte.');
    dispatch(authRequestFailed(message));
    throw new Error(message);
  }
}

export async function loginWithReduxQuery(dispatch: AppDispatch, payload: LoginRequest) {
  dispatch(authRequestStarted());

  try {
    const result = await executeMutation(dispatch, afyaQueryConfigs.login(payload));
    const authPayload = unwrapEnvelopeData<AuthPayload>(result, 'Connexion impossible.');
    dispatch(sessionEstablished(authPayload));
    return authPayload;
  } catch (error) {
    const message = getErrorMessage(error, 'Connexion impossible.');
    dispatch(authRequestFailed(message));
    throw new Error(message);
  }
}

export async function refreshSessionWithReduxQuery(
  dispatch: AppDispatch,
  payload: RefreshRequest
) {
  dispatch(authRequestStarted());

  try {
    const result = await executeMutation(dispatch, afyaQueryConfigs.refresh(payload));
    const authPayload = unwrapEnvelopeData<AuthPayload>(result, 'Session expiree.');
    dispatch(sessionEstablished(authPayload));
    return authPayload;
  } catch (error) {
    const message = getErrorMessage(error, 'Session expiree.');
    dispatch(sessionEnded(message));
    throw new Error(message);
  }
}

export async function loadCurrentUserWithReduxQuery(dispatch: AppDispatch, accessToken: string) {
  try {
    const result = await executeRequest(dispatch, afyaQueryConfigs.me(accessToken));
    const user = unwrapEnvelopeData<User>(result, 'Impossible de charger le profil utilisateur.');
    dispatch(currentUserLoaded(user));
    return user;
  } catch (error) {
    const message = getErrorMessage(error, 'Impossible de charger le profil utilisateur.');
    dispatch(authRequestFailed(message));
    throw new Error(message);
  }
}

export async function logoutWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  refreshToken?: string
) {
  try {
    await executeMutation(dispatch, afyaQueryConfigs.logout(accessToken, refreshToken));
  } finally {
    dispatch(clearSession());
  }
}

export async function fetchMyPatientProfile(dispatch: AppDispatch, accessToken: string) {
  const result = await executeRequest(dispatch, afyaQueryConfigs.getMyPatientProfile(accessToken));
  return unwrapEnvelopeData<PatientProfile>(result, 'Impossible de charger le profil patient.');
}

export async function fetchPatientById(dispatch: AppDispatch, accessToken: string, patientId: string) {
  const result = await executeRequest(dispatch, afyaQueryConfigs.getPatientById(accessToken, patientId));
  return unwrapEnvelopeData<PatientProfile>(result, 'Impossible de charger le patient.');
}

export async function createPatientProfileWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  payload: CreatePatientProfileRequest
) {
  const result = await executeMutation(dispatch, afyaQueryConfigs.createPatientProfile(accessToken, payload));
  return unwrapEnvelopeData<PatientProfile>(result, 'Impossible de creer le profil patient.');
}

export async function fetchMyDoctorProfile(dispatch: AppDispatch, accessToken: string) {
  const result = await executeRequest(dispatch, afyaQueryConfigs.getMyDoctorProfile(accessToken));
  return unwrapEnvelopeData<DoctorProfile>(result, 'Impossible de charger le profil medecin.');
}

export async function createDoctorProfileWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  payload: CreateDoctorProfileRequest
) {
  const result = await executeMutation(dispatch, afyaQueryConfigs.createDoctorProfile(accessToken, payload));
  return unwrapEnvelopeData<DoctorProfile>(result, 'Impossible de creer le profil medecin.');
}

export async function fetchDoctorPatients(
  dispatch: AppDispatch,
  accessToken: string,
  query?: { page?: number; limit?: number }
) {
  const result = await executeRequest(dispatch, afyaQueryConfigs.listDoctorPatients(accessToken, query));
  return {
    items: unwrapEnvelopeData<PatientProfile[]>(result, 'Impossible de charger les patients.'),
    meta: unwrapEnvelopeMeta<PaginationMeta>(result, 'Impossible de charger les patients.'),
  } satisfies PaginatedResult<PatientProfile[]>;
}

export async function fetchConversation(
  dispatch: AppDispatch,
  accessToken: string,
  otherUserId: string,
  query?: { page?: number; limit?: number }
) {
  const result = await executeRequest(
    dispatch,
    afyaQueryConfigs.getConversation(accessToken, otherUserId, query)
  );

  return {
    items: unwrapEnvelopeData<ChatMessage[]>(result, 'Impossible de charger la conversation.'),
    meta: unwrapEnvelopeMeta<PaginationMeta>(result, 'Impossible de charger la conversation.'),
  } satisfies PaginatedResult<ChatMessage[]>;
}

export async function sendMessageWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  payload: SendMessageRequest
) {
  const result = await executeMutation(dispatch, afyaQueryConfigs.sendMessage(accessToken, payload));
  return unwrapEnvelopeData<ChatMessage>(result, 'Impossible d envoyer le message.');
}

export async function fetchPatientRecords(
  dispatch: AppDispatch,
  accessToken: string,
  patientId: string,
  query?: { page?: number; limit?: number }
) {
  const result = await executeRequest(
    dispatch,
    afyaQueryConfigs.listPatientRecords(accessToken, patientId, query)
  );

  return {
    items: unwrapEnvelopeData<MedicalRecord[]>(result, 'Impossible de charger l historique medical.'),
    meta: unwrapEnvelopeMeta<PaginationMeta>(result, 'Impossible de charger l historique medical.'),
  } satisfies PaginatedResult<MedicalRecord[]>;
}

export async function addConsultationWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  payload: AddConsultationRequest
) {
  const result = await executeMutation(dispatch, afyaQueryConfigs.addConsultation(accessToken, payload));
  return unwrapEnvelopeData<MedicalRecord>(result, 'Impossible d ajouter la consultation.');
}

export async function fetchPatientPrescriptions(
  dispatch: AppDispatch,
  accessToken: string,
  patientId: string,
  query?: { page?: number; limit?: number }
) {
  const result = await executeRequest(
    dispatch,
    afyaQueryConfigs.listPatientPrescriptions(accessToken, patientId, query)
  );

  return {
    items: unwrapEnvelopeData<Prescription[]>(result, 'Impossible de charger les prescriptions.'),
    meta: unwrapEnvelopeMeta<PaginationMeta>(result, 'Impossible de charger les prescriptions.'),
  } satisfies PaginatedResult<Prescription[]>;
}

export async function addPrescriptionWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  payload: AddPrescriptionRequest
) {
  const result = await executeMutation(dispatch, afyaQueryConfigs.addPrescription(accessToken, payload));
  return unwrapEnvelopeData<Prescription>(result, 'Impossible de creer la prescription.');
}

export async function schedulePrescriptionRemindersWithReduxQuery(
  dispatch: AppDispatch,
  accessToken: string,
  prescriptionId: string,
  payload: ScheduleRemindersRequest
) {
  const result = await executeMutation(
    dispatch,
    afyaQueryConfigs.scheduleReminders(accessToken, prescriptionId, payload)
  );
  return unwrapEnvelopeData<Prescription>(result, 'Impossible de mettre a jour les rappels.');
}
