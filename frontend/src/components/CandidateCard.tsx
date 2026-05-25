import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Candidate } from '../services/positionService';

interface CandidateCardProps {
    candidate: Candidate;
    index: number;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, index }) => {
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
        <Draggable draggableId={String(candidate.id)} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`candidate-card ${snapshot.isDragging ? 'is-dragging' : ''}`}
                >
                    <div className="candidate-name">{candidate.fullName}</div>
                    {renderScore(candidate.averageScore)}
                </div>
            )}
        </Draggable>
    );
};

export default CandidateCard;
