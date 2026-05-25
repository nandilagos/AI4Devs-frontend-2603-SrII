const API_BASE_URL = 'http://localhost:3010';

// Error de API que conserva el código de estado HTTP, para que la UI pueda
// distinguir un 404 sin depender del texto de `statusText` (vacío en HTTP/2).
export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

export interface InterviewStep {
    id: number;
    interviewFlowId: number;
    interviewTypeId: number;
    name: string;
    orderIndex: number;
}

export interface InterviewFlow {
    id: number;
    description: string;
    interviewSteps: InterviewStep[];
}

export interface InterviewFlowResponse {
    positionName: string;
    interviewFlow: InterviewFlow;
}

export interface Candidate {
    fullName: string;
    currentInterviewStep: string;
    averageScore: number;
    id: number;
    applicationId: number;
}

export interface UpdateCandidateStageRequest {
    applicationId: number;
    currentInterviewStep: number;
}

export interface UpdateCandidateStageResponse {
    message: string;
    data: {
        id: number;
        positionId: number;
        candidateId: number;
        applicationDate: string;
        currentInterviewStep: number;
        notes: string | null;
        interviews: any[];
    };
}

export const getInterviewFlow = async (positionId: number): Promise<InterviewFlowResponse> => {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/interviewflow`);
    if (!response.ok) {
        throw new ApiError(`Error al obtener el flujo de entrevistas: ${response.statusText}`, response.status);
    }
    const data = await response.json();
    return data.interviewFlow;
};

export const getCandidatesByPosition = async (positionId: number): Promise<Candidate[]> => {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/candidates`);
    if (!response.ok) {
        throw new ApiError(`Error al obtener los candidatos: ${response.statusText}`, response.status);
    }
    return response.json();
};

export const updateCandidateStage = async (
    candidateId: number,
    data: UpdateCandidateStageRequest
): Promise<UpdateCandidateStageResponse> => {
    const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        throw new ApiError(`Error al actualizar la etapa del candidato: ${response.statusText}`, response.status);
    }
    return response.json();
};
