# Etapa 2 — Servicio de API (TDD con Jest)

## Objetivo
Crear `positionService.ts` siguiendo TDD con tests unitarios de Jest. No hay tests E2E en esta etapa porque es lógica pura sin UI.

## Contexto del Backend

**GET `/position/:id/interviewflow`** — respuesta real:
```json
{
    "interviewFlow": {
        "positionName": "Senior backend engineer",
        "interviewFlow": {
            "id": 1,
            "description": "Standard development interview process",
            "interviewSteps": [
                { "id": 1, "interviewFlowId": 1, "interviewTypeId": 1, "name": "Initial Screening", "orderIndex": 1 },
                { "id": 2, "interviewFlowId": 1, "interviewTypeId": 2, "name": "Technical Interview", "orderIndex": 2 }
            ]
        }
    }
}
```
Nota: el backend envuelve en `{ interviewFlow: { positionName, interviewFlow } }`.

**GET `/position/:id/candidates`** — respuesta:
```json
[
    { "fullName": "Jane Smith", "currentInterviewStep": "Technical Interview", "averageScore": 4, "id": 1, "applicationId": 1 }
]
```

**PUT `/candidates/:id`** — body: `{ applicationId: 1, currentInterviewStep: 3 }`

## Pasos

### 2.1 RED — Tests unitarios del servicio

**Crear:** `frontend/src/services/__tests__/positionService.test.ts`

```typescript
import {
    getInterviewFlow,
    getCandidatesByPosition,
    updateCandidateStage,
    InterviewFlowResponse,
    Candidate,
} from '../positionService';

beforeEach(() => {
    jest.resetAllMocks();
});

describe('positionService', () => {

    // ==========================================
    // getInterviewFlow
    // ==========================================
    describe('getInterviewFlow', () => {
        const mockApiResponse = {
            interviewFlow: {
                positionName: 'Senior Backend Engineer',
                interviewFlow: {
                    id: 1,
                    description: 'Standard process',
                    interviewSteps: [
                        { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Initial Screening', orderIndex: 1 },
                        { id: 2, interviewFlowId: 1, interviewTypeId: 2, name: 'Technical Interview', orderIndex: 2 },
                    ],
                },
            },
        };

        test('llama al endpoint correcto con el positionId', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockApiResponse),
            });

            await getInterviewFlow(1);
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:3010/position/1/interviewflow'
            );
        });

        test('desempaqueta correctamente la respuesta del backend', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockApiResponse),
            });

            const result = await getInterviewFlow(1);
            expect(result.positionName).toBe('Senior Backend Engineer');
            expect(result.interviewFlow.interviewSteps).toHaveLength(2);
            expect(result.interviewFlow.interviewSteps[0].name).toBe('Initial Screening');
        });

        test('lanza error cuando la respuesta no es ok', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: false,
                statusText: 'Not Found',
            });

            await expect(getInterviewFlow(999)).rejects.toThrow(
                'Error al obtener el flujo de entrevistas'
            );
        });
    });

    // ==========================================
    // getCandidatesByPosition
    // ==========================================
    describe('getCandidatesByPosition', () => {
        const mockCandidates: Candidate[] = [
            { fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4, id: 1, applicationId: 1 },
            { fullName: 'Carlos García', currentInterviewStep: 'Initial Screening', averageScore: 0, id: 2, applicationId: 2 },
        ];

        test('llama al endpoint correcto con el positionId', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockCandidates),
            });

            await getCandidatesByPosition(1);
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:3010/position/1/candidates'
            );
        });

        test('retorna el array de candidatos correctamente', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockCandidates),
            });

            const result = await getCandidatesByPosition(1);
            expect(result).toHaveLength(2);
            expect(result[0].fullName).toBe('Jane Smith');
            expect(result[1].averageScore).toBe(0);
        });

        test('lanza error cuando la respuesta no es ok', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: false,
                statusText: 'Server Error',
            });

            await expect(getCandidatesByPosition(1)).rejects.toThrow(
                'Error al obtener los candidatos'
            );
        });
    });

    // ==========================================
    // updateCandidateStage
    // ==========================================
    describe('updateCandidateStage', () => {
        const mockResponse = {
            message: 'Candidate stage updated successfully',
            data: {
                id: 1, positionId: 1, candidateId: 1,
                applicationDate: '2024-06-04T13:34:58.304Z',
                currentInterviewStep: 3, notes: null, interviews: [],
            },
        };

        test('llama al endpoint correcto con método PUT y body', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockResponse),
            });

            await updateCandidateStage(1, { applicationId: 1, currentInterviewStep: 3 });

            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:3010/candidates/1',
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ applicationId: 1, currentInterviewStep: 3 }),
                }
            );
        });

        test('retorna la respuesta del backend correctamente', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve(mockResponse),
            });

            const result = await updateCandidateStage(1, { applicationId: 1, currentInterviewStep: 3 });
            expect(result.message).toBe('Candidate stage updated successfully');
            expect(result.data.currentInterviewStep).toBe(3);
        });

        test('lanza error cuando la respuesta no es ok', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: false,
                statusText: 'Bad Request',
            });

            await expect(
                updateCandidateStage(1, { applicationId: 1, currentInterviewStep: 99 })
            ).rejects.toThrow('Error al actualizar la etapa del candidato');
        });
    });
});
```

**Ejecutar — debe FALLAR (RED):**
```bash
npx react-scripts test --watchAll=false --testPathPattern="positionService.test"
```

### 2.2 GREEN — Implementar positionService.ts

**Crear:** `frontend/src/services/positionService.ts`

```typescript
const API_BASE_URL = 'http://localhost:3010';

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
        throw new Error(`Error al obtener el flujo de entrevistas: ${response.statusText}`);
    }
    const data = await response.json();
    return data.interviewFlow;
};

export const getCandidatesByPosition = async (positionId: number): Promise<Candidate[]> => {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/candidates`);
    if (!response.ok) {
        throw new Error(`Error al obtener los candidatos: ${response.statusText}`);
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
        throw new Error(`Error al actualizar la etapa del candidato: ${response.statusText}`);
    }
    return response.json();
};
```

**Ejecutar — debe PASAR (GREEN).**

### 2.3 REFACTOR

Revisar código. Todos los tests deben seguir pasando.

## Criterios de Aceptación

### Jest (9 tests)
- [ ] `getInterviewFlow` — endpoint correcto ✅
- [ ] `getInterviewFlow` — desempaqueta respuesta ✅
- [ ] `getInterviewFlow` — error en respuesta no-ok ✅
- [ ] `getCandidatesByPosition` — endpoint correcto ✅
- [ ] `getCandidatesByPosition` — retorna candidatos ✅
- [ ] `getCandidatesByPosition` — error en respuesta no-ok ✅
- [ ] `updateCandidateStage` — PUT con body correcto ✅
- [ ] `updateCandidateStage` — retorna respuesta ✅
- [ ] `updateCandidateStage` — error en respuesta no-ok ✅
