import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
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
            <Droppable droppableId={String(stepId)}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`kanban-column-content ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                    >
                        {candidates.map((candidate, index) => (
                            <CandidateCard key={candidate.id} candidate={candidate} index={index} />
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </div>
    );
};

export default KanbanColumn;
