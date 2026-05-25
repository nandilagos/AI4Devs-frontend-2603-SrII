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

    // ==========================================
    // Errores con código de estado HTTP
    // ==========================================
    describe('errores exponen el status HTTP', () => {
        test('getInterviewFlow adjunta status=404 aunque statusText venga vacío (HTTP/2)', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: false,
                status: 404,
                statusText: '',
            });

            await expect(getInterviewFlow(999)).rejects.toMatchObject({ status: 404 });
        });

        test('getCandidatesByPosition adjunta el status HTTP al error', async () => {
            global.fetch = jest.fn().mockResolvedValue({
                ok: false,
                status: 500,
                statusText: '',
            });

            await expect(getCandidatesByPosition(1)).rejects.toMatchObject({ status: 500 });
        });
    });
});
