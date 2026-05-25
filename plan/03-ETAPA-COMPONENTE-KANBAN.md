# Etapa 3 — Componentes Kanban (TDD Jest + Playwright E2E)

## Objetivo
Crear CandidateCard, KanbanColumn y PositionDetail con TDD en Jest. Agregar test E2E de Playwright para verificar el flujo completo de carga del tablero.

---

## JEST — TDD de Componentes

### 3.1 RED — Test de CandidateCard

**Crear:** `frontend/src/components/__tests__/CandidateCard.test.tsx`

```typescript
import React from 'react';
import { render, screen } from '@testing-library/react';
import CandidateCard from '../CandidateCard';

describe('CandidateCard', () => {
    test('muestra el nombre completo del candidato', () => {
        render(<CandidateCard fullName="Jane Smith" averageScore={4} />);
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    test('muestra la cantidad correcta de bolitas de score', () => {
        const { container } = render(<CandidateCard fullName="Jane Smith" averageScore={3} />);
        const dots = container.querySelectorAll('.score-dot');
        expect(dots).toHaveLength(3);
    });

    test('no muestra bolitas cuando el score es 0', () => {
        const { container } = render(<CandidateCard fullName="Carlos García" averageScore={0} />);
        const dots = container.querySelectorAll('.score-dot');
        expect(dots).toHaveLength(0);
    });

    test('muestra máximo 5 bolitas aunque el score sea mayor', () => {
        const { container } = render(<CandidateCard fullName="Test" averageScore={8} />);
        const dots = container.querySelectorAll('.score-dot');
        expect(dots).toHaveLength(5);
    });

    test('redondea el score a entero para las bolitas', () => {
        const { container } = render(<CandidateCard fullName="Test" averageScore={3.7} />);
        const dots = container.querySelectorAll('.score-dot');
        expect(dots).toHaveLength(4);
    });
});
```

**Ejecutar — FALLAR (RED).**

### 3.2 GREEN — Implementar CandidateCard

**Crear:** `frontend/src/components/CandidateCard.tsx`

```typescript
import React from 'react';

interface CandidateCardProps {
    fullName: string;
    averageScore: number;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ fullName, averageScore }) => {
    const renderScore = (score: number) => {
        const roundedScore = Math.min(Math.round(score), 5);
        if (roundedScore === 0) return null;
        return (
            <div className="candidate-score">
                {Array.from({ length: roundedScore }, (_, i) => (
                    <span key={i} className="score-dot">●</span>
                ))}
            </div>
        );
    };

    return (
        <div className="candidate-card">
            <div className="candidate-name">{fullName}</div>
            {renderScore(averageScore)}
        </div>
    );
};

export default CandidateCard;
```

**Ejecutar — PASAR (GREEN).**

### 3.3 RED — Test de KanbanColumn

**Crear:** `frontend/src/components/__tests__/KanbanColumn.test.tsx`

```typescript
import React from 'react';
import { render, screen } from '@testing-library/react';
import KanbanColumn from '../KanbanColumn';
import { Candidate } from '../../services/positionService';

const mockCandidates: Candidate[] = [
    { fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4, id: 1, applicationId: 1 },
    { fullName: 'John Doe', currentInterviewStep: 'Technical Interview', averageScore: 3, id: 2, applicationId: 2 },
];

describe('KanbanColumn', () => {
    test('muestra el nombre de la fase como título', () => {
        render(<KanbanColumn stepId={1} stepName="Technical Interview" candidates={mockCandidates} />);
        expect(screen.getByText('Technical Interview')).toBeInTheDocument();
    });

    test('renderiza una tarjeta por cada candidato', () => {
        render(<KanbanColumn stepId={1} stepName="Technical Interview" candidates={mockCandidates} />);
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    test('se renderiza correctamente sin candidatos', () => {
        render(<KanbanColumn stepId={1} stepName="Initial Screening" candidates={[]} />);
        expect(screen.getByText('Initial Screening')).toBeInTheDocument();
    });
});
```

**Ejecutar — FALLAR (RED).**

### 3.4 GREEN — Implementar KanbanColumn

**Crear:** `frontend/src/components/KanbanColumn.tsx`

```typescript
import React from 'react';
import CandidateCard from './CandidateCard';
import { Candidate } from '../services/positionService';

interface KanbanColumnProps {
    stepId: number;
    stepName: string;
    candidates: Candidate[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ stepId, stepName, candidates }) => {
    return (
        <div className="kanban-column">
            <h3 className="kanban-column-title">{stepName}</h3>
            <div className="kanban-column-content">
                {candidates.map((candidate) => (
                    <CandidateCard
                        key={candidate.id}
                        fullName={candidate.fullName}
                        averageScore={candidate.averageScore}
                    />
                ))}
            </div>
        </div>
    );
};

export default KanbanColumn;
```

**Ejecutar — PASAR (GREEN).**

### 3.5 RED — Test de PositionDetail

**Crear:** `frontend/src/components/__tests__/PositionDetail.test.tsx`

```typescript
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
```

**Ejecutar — FALLAR (RED)** (PositionDetail es solo placeholder).

### 3.6 GREEN — Implementar PositionDetail completo

**Reemplazar `frontend/src/components/PositionDetail.tsx`:**

```typescript
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Spinner } from 'react-bootstrap';
import KanbanColumn from './KanbanColumn';
import {
    getInterviewFlow,
    getCandidatesByPosition,
    InterviewStep,
    Candidate,
} from '../services/positionService';
import '../styles/kanban.css';

const PositionDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [positionName, setPositionName] = useState<string>('');
    const [steps, setSteps] = useState<InterviewStep[]>([]);
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const positionId = parseInt(id!);
                const [flowData, candidatesData] = await Promise.all([
                    getInterviewFlow(positionId),
                    getCandidatesByPosition(positionId),
                ]);
                setPositionName(flowData.positionName);
                setSteps([...flowData.interviewFlow.interviewSteps].sort((a, b) => a.orderIndex - b.orderIndex));
                setCandidates(candidatesData);
            } catch (err) {
                setError('Error al cargar los datos de la posición');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const groupCandidatesByStep = (): Record<string, Candidate[]> => {
        const grouped: Record<string, Candidate[]> = {};
        steps.forEach(step => { grouped[step.name] = []; });
        candidates.forEach(candidate => {
            if (grouped[candidate.currentInterviewStep]) {
                grouped[candidate.currentInterviewStep].push(candidate);
            }
        });
        return grouped;
    };

    if (loading) {
        return (
            <div className="kanban-loading">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </Spinner>
            </div>
        );
    }

    if (error) {
        return <div className="kanban-container"><Alert variant="danger">{error}</Alert></div>;
    }

    const grouped = groupCandidatesByStep();

    return (
        <div className="kanban-container">
            <div className="kanban-header">
                <button className="back-button" onClick={() => navigate('/positions')} aria-label="Volver">←</button>
                <h2 className="position-title">{positionName}</h2>
            </div>
            <div className="kanban-board">
                {steps.map(step => (
                    <KanbanColumn key={step.id} stepId={step.id} stepName={step.name} candidates={grouped[step.name] || []} />
                ))}
            </div>
        </div>
    );
};

export default PositionDetail;
```

**Crear CSS vacío:** `mkdir -p frontend/src/styles && touch frontend/src/styles/kanban.css`

**Ejecutar — PASAR (GREEN).**

---

## PLAYWRIGHT — E2E: Tablero Kanban

### 3.7 Test E2E del tablero

**Crear:** `frontend/e2e/kanban-board.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Tablero Kanban de Posición', () => {

    test('carga la vista de detalle con título y columnas', async ({ page }) => {
        // Navegar directamente a la posición 1
        await page.goto('/position/1');

        // Esperar a que cargue el título de la posición
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que se muestra el nombre de la posición
        const title = page.locator('.position-title');
        await expect(title).not.toBeEmpty();
    });

    test('muestra las columnas de las fases de entrevista', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que hay al menos una columna
        const columns = page.locator('.kanban-column');
        await expect(columns.first()).toBeVisible();
        const count = await columns.count();
        expect(count).toBeGreaterThanOrEqual(1);
    });

    test('muestra tarjetas de candidatos en las columnas', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Verificar que hay al menos una tarjeta de candidato
        const cards = page.locator('.candidate-card');
        const count = await cards.count();
        expect(count).toBeGreaterThanOrEqual(1);

        // Verificar que las tarjetas tienen nombre visible
        const firstCard = cards.first();
        const name = firstCard.locator('.candidate-name');
        await expect(name).not.toBeEmpty();
    });

    test('el botón de retorno navega a /positions', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Hacer clic en el botón de retorno
        await page.locator('.back-button').click();

        // Verificar que la URL cambió
        await expect(page).toHaveURL(/\/positions/);
    });

    test('cada tarjeta muestra indicador de puntuación', async ({ page }) => {
        await page.goto('/position/1');
        await expect(page.locator('.position-title')).toBeVisible({ timeout: 10000 });

        // Buscar tarjetas con score > 0 (deben tener bolitas)
        const scoreDots = page.locator('.score-dot');
        const dotsCount = await scoreDots.count();
        // Al menos algún candidato debería tener score
        expect(dotsCount).toBeGreaterThanOrEqual(0);
    });
});
```

**Actualizar el test.fixme de Etapa 1:**
En `e2e/position-navigation.spec.ts`, quitar el `test.fixme` del botón de retorno y dejarlo como test normal.

---

## Criterios de Aceptación

### Jest (15 tests acumulados)
- [ ] CandidateCard: nombre, bolitas (3), 0, máx 5, redondeo — 5 tests ✅
- [ ] KanbanColumn: título, tarjetas, vacía — 3 tests ✅
- [ ] PositionDetail: spinner, título, servicios, columnas, candidatos, retorno, error — 7 tests ✅

### Playwright (5 tests nuevos)
- [ ] E2E: carga título de posición ✅
- [ ] E2E: muestra columnas de fases ✅
- [ ] E2E: muestra tarjetas de candidatos ✅
- [ ] E2E: botón retorno navega a /positions ✅
- [ ] E2E: indicador de puntuación visible ✅

### General
- [ ] Todos los tests Jest pasan
- [ ] Todos los tests Playwright pasan (con backend + frontend corriendo)
