import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PositionDetail from '../PositionDetail';
import * as positionService from '../../services/positionService';

jest.mock('../../services/positionService');
const mockedService = positionService as jest.Mocked<typeof positionService>;

const mockInterviewFlowResponse: positionService.InterviewFlowResponse = {
    positionName: 'Senior Backend Engineer',
    interviewFlow: {
        id: 1,
        description: 'Standard process',
        interviewSteps: [
            { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Initial Screening', orderIndex: 1 },
            { id: 2, interviewFlowId: 1, interviewTypeId: 2, name: 'Technical Interview', orderIndex: 2 },
            { id: 3, interviewFlowId: 1, interviewTypeId: 3, name: 'Manager Interview', orderIndex: 3 },
        ],
    },
};

const mockCandidates: positionService.Candidate[] = [
    { fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4, id: 1, applicationId: 1 },
    { fullName: 'Carlos García', currentInterviewStep: 'Initial Screening', averageScore: 0, id: 2, applicationId: 2 },
    { fullName: 'John Doe', currentInterviewStep: 'Manager Interview', averageScore: 5, id: 3, applicationId: 3 },
];

const renderWithRouter = (positionId: string = '1') => {
    return render(
        <MemoryRouter initialEntries={[`/position/${positionId}`]}>
            <Routes>
                <Route path="/position/:id" element={<PositionDetail />} />
                <Route path="/positions" element={<div>Positions Page</div>} />
            </Routes>
        </MemoryRouter>
    );
};

describe('PositionDetail', () => {
    beforeEach(() => {
        mockedService.getInterviewFlow.mockResolvedValue(mockInterviewFlowResponse);
        mockedService.getCandidatesByPosition.mockResolvedValue(mockCandidates);
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    test('muestra un spinner mientras carga los datos', () => {
        renderWithRouter();
        expect(screen.getByRole('status')).toBeInTheDocument();
    });

    test('muestra el título de la posición después de cargar', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });
    });

    test('llama a los servicios con el id correcto', async () => {
        renderWithRouter('1');
        await waitFor(() => {
            expect(mockedService.getInterviewFlow).toHaveBeenCalledWith(1);
            expect(mockedService.getCandidatesByPosition).toHaveBeenCalledWith(1);
        });
    });

    test('renderiza una columna por cada fase del proceso', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Initial Screening')).toBeInTheDocument();
            expect(screen.getByText('Technical Interview')).toBeInTheDocument();
            expect(screen.getByText('Manager Interview')).toBeInTheDocument();
        });
    });

    test('muestra todos los candidatos', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
            expect(screen.getByText('Carlos García')).toBeInTheDocument();
            expect(screen.getByText('John Doe')).toBeInTheDocument();
        });
    });

    test('muestra el botón de retorno', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });
        expect(screen.getByRole('button', { name: /volver/i })).toBeInTheDocument();
    });

    test('muestra error cuando falla la carga', async () => {
        mockedService.getInterviewFlow.mockRejectedValue(new Error('Network error'));
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText(/error/i)).toBeInTheDocument();
        });
    });
});

describe('PositionDetail - Drag & Drop', () => {
    beforeEach(() => {
        mockedService.getInterviewFlow.mockResolvedValue(mockInterviewFlowResponse);
        mockedService.getCandidatesByPosition.mockResolvedValue(mockCandidates);
        mockedService.updateCandidateStage.mockResolvedValue({
            message: 'Candidate stage updated successfully',
            data: {
                id: 1, positionId: 1, candidateId: 1,
                applicationDate: '2024-06-04T13:34:58.304Z',
                currentInterviewStep: 3, notes: null, interviews: [],
            },
        });
    });

    afterEach(() => jest.resetAllMocks());

    test('las columnas son zonas de drop válidas', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });
        const droppables = document.querySelectorAll('[data-rfd-droppable-id]');
        expect(droppables.length).toBe(3);
    });

    test('las tarjetas son elementos arrastrables', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        });
        const draggables = document.querySelectorAll('[data-rfd-draggable-id]');
        expect(draggables.length).toBe(3);
    });

    test('cada droppable tiene un id que corresponde al step id', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });
        const droppables = document.querySelectorAll('[data-rfd-droppable-id]');
        const droppableIds = Array.from(droppables).map(d => d.getAttribute('data-rfd-droppable-id'));
        expect(droppableIds).toContain('1');
        expect(droppableIds).toContain('2');
        expect(droppableIds).toContain('3');
    });

    test('cada draggable tiene un id que corresponde al candidate id', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        });
        const draggables = document.querySelectorAll('[data-rfd-draggable-id]');
        const draggableIds = Array.from(draggables).map(d => d.getAttribute('data-rfd-draggable-id'));
        expect(draggableIds).toContain('1');
        expect(draggableIds).toContain('2');
        expect(draggableIds).toContain('3');
    });

    test('no se llama a updateCandidateStage sin arrastrar', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });
        expect(mockedService.updateCandidateStage).not.toHaveBeenCalled();
    });
});

describe('PositionDetail - Estructura CSS', () => {
    beforeEach(() => {
        mockedService.getInterviewFlow.mockResolvedValue(mockInterviewFlowResponse);
        mockedService.getCandidatesByPosition.mockResolvedValue(mockCandidates);
    });

    afterEach(() => jest.resetAllMocks());

    test('aplica las clases CSS del kanban correctamente', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });

        expect(document.querySelector('.kanban-container')).toBeInTheDocument();
        expect(document.querySelector('.kanban-header')).toBeInTheDocument();
        expect(document.querySelector('.kanban-board')).toBeInTheDocument();
        expect(document.querySelector('.back-button')).toBeInTheDocument();
        expect(document.querySelector('.position-title')).toBeInTheDocument();
    });

    test('renderiza el número correcto de columnas y tarjetas', async () => {
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
        });

        expect(document.querySelectorAll('.kanban-column')).toHaveLength(3);
        expect(document.querySelectorAll('.candidate-card')).toHaveLength(3);
    });

    test('renderiza la cantidad correcta total de bolitas de score', async () => {
        // Jane=4, Carlos=0, John=5 → 9 bolitas
        renderWithRouter();
        await waitFor(() => {
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        });

        const dots = document.querySelectorAll('.score-dot');
        expect(dots).toHaveLength(9);
    });
});

describe('PositionDetail - Casos límite', () => {
    afterEach(() => jest.resetAllMocks());

    // Simula un 404 como llegaría en HTTP/2: statusText vacío, pero status=404.
    const make404 = () => {
        const err: any = new Error('Error al obtener el flujo de entrevistas: ');
        err.status = 404;
        return err;
    };

    test('muestra "Posición no encontrada" cuando el backend responde 404 (por status, sin statusText)', async () => {
        mockedService.getInterviewFlow.mockRejectedValue(make404());
        mockedService.getCandidatesByPosition.mockResolvedValue([]);
        renderWithRouter('999');
        await waitFor(() => {
            expect(screen.getByText(/no encontrada/i)).toBeInTheDocument();
        });
    });

    test('el estado de error muestra un botón de retorno', async () => {
        mockedService.getInterviewFlow.mockRejectedValue(make404());
        mockedService.getCandidatesByPosition.mockResolvedValue([]);
        renderWithRouter('999');
        await waitFor(() => {
            expect(screen.getByText(/no encontrada/i)).toBeInTheDocument();
        });
        expect(screen.getByRole('button', { name: /volver/i })).toBeInTheDocument();
    });

    test('muestra un mensaje cuando el proceso no tiene fases definidas', async () => {
        mockedService.getInterviewFlow.mockResolvedValue({
            positionName: 'Data Scientist',
            interviewFlow: { id: 2, description: 'Data science', interviewSteps: [] },
        });
        mockedService.getCandidatesByPosition.mockResolvedValue([
            { fullName: 'John Doe', currentInterviewStep: 'Technical Interview', averageScore: 5, id: 1, applicationId: 2 },
        ]);
        renderWithRouter('2');
        await waitFor(() => {
            expect(screen.getByText('Data Scientist')).toBeInTheDocument();
        });
        expect(screen.getByText(/no tiene fases/i)).toBeInTheDocument();
        // El título y el botón de retorno siguen presentes
        expect(screen.getByRole('button', { name: /volver/i })).toBeInTheDocument();
    });

    test('no descarta en silencio a candidatos cuya etapa no está en el flujo', async () => {
        mockedService.getInterviewFlow.mockResolvedValue({
            positionName: 'Posición X',
            interviewFlow: {
                id: 1,
                description: 'flujo',
                interviewSteps: [
                    { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Initial Screening', orderIndex: 1 },
                ],
            },
        });
        mockedService.getCandidatesByPosition.mockResolvedValue([
            { fullName: 'En Columna', currentInterviewStep: 'Initial Screening', averageScore: 2, id: 1, applicationId: 1 },
            { fullName: 'Fulano Fantasma', currentInterviewStep: 'Etapa Inexistente', averageScore: 3, id: 2, applicationId: 2 },
        ]);
        renderWithRouter('1');
        await waitFor(() => {
            expect(screen.getByText('Posición X')).toBeInTheDocument();
        });
        // El tablero sigue presente (la columna del flujo)
        expect(screen.getByText('Initial Screening')).toBeInTheDocument();
        // El candidato huérfano NO desaparece: aparece en un aviso
        expect(screen.getByText(/Fulano Fantasma/)).toBeInTheDocument();
        expect(screen.getByText(/fuera de este flujo/i)).toBeInTheDocument();
    });
});
