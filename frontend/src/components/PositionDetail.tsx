import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Spinner } from 'react-bootstrap';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';
import {
    getInterviewFlow,
    getCandidatesByPosition,
    updateCandidateStage,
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
    // Error transitorio de actualización (drag & drop). Se muestra como aviso
    // sobre el tablero, sin reemplazar toda la vista como hace `error`.
    const [updateError, setUpdateError] = useState<string>('');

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
                const status = (err as { status?: number } | null)?.status;
                const message = err instanceof Error ? err.message : '';
                if (status === 404 || /not found/i.test(message)) {
                    setError('Posición no encontrada');
                } else {
                    setError('Error al cargar los datos de la posición');
                }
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

    const handleDragEnd = async (result: DropResult) => {
        const { destination, draggableId } = result;
        if (!destination) return;
        if (result.source.droppableId === destination.droppableId) return;

        const candidateId = parseInt(draggableId);
        const candidate = candidates.find(c => c.id === candidateId);
        if (!candidate) return;

        const destinationStepId = parseInt(destination.droppableId);
        const destinationStep = steps.find(s => s.id === destinationStepId);
        if (!destinationStep) return;

        const previousCandidates = [...candidates];
        setCandidates(prev => prev.map(c =>
            c.id === candidateId ? { ...c, currentInterviewStep: destinationStep.name } : c
        ));

        try {
            await updateCandidateStage(candidateId, {
                applicationId: candidate.applicationId,
                currentInterviewStep: destinationStepId,
            });
        } catch (err) {
            setCandidates(previousCandidates);
            setUpdateError('Error al actualizar la etapa del candidato');
            setTimeout(() => setUpdateError(''), 3000);
        }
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
        return (
            <div className="kanban-container">
                <div className="kanban-header">
                    <button className="back-button" onClick={() => navigate('/positions')} aria-label="Volver">←</button>
                </div>
                <Alert variant="danger">{error}</Alert>
            </div>
        );
    }

    const grouped = groupCandidatesByStep();
    // Candidatos cuya etapa actual no corresponde a ninguna fase del flujo.
    // Antes se descartaban en silencio; ahora se hacen visibles.
    const stepNames = new Set(steps.map(s => s.name));
    const unassignedCandidates = candidates.filter(c => !stepNames.has(c.currentInterviewStep));

    return (
        <div className="kanban-container">
            <div className="kanban-header">
                <button className="back-button" onClick={() => navigate('/positions')} aria-label="Volver">←</button>
                <h2 className="position-title">{positionName}</h2>
            </div>
            {updateError && (
                <Alert variant="danger" className="kanban-update-error" onClose={() => setUpdateError('')} dismissible>
                    {updateError}
                </Alert>
            )}
            {unassignedCandidates.length > 0 && (
                <Alert variant="warning" className="kanban-unassigned">
                    {unassignedCandidates.length} candidato(s) en etapas fuera de este flujo:{' '}
                    {unassignedCandidates.map(c => c.fullName).join(', ')}.
                </Alert>
            )}
            {steps.length === 0 ? (
                <Alert variant="info" className="kanban-empty">
                    Este proceso no tiene fases de entrevista definidas.
                </Alert>
            ) : (
                <DragDropContext onDragEnd={handleDragEnd}>
                    <div className="kanban-board">
                        {steps.map(step => (
                            <KanbanColumn key={step.id} stepId={step.id} stepName={step.name} candidates={grouped[step.name] || []} />
                        ))}
                    </div>
                </DragDropContext>
            )}
        </div>
    );
};

export default PositionDetail;
