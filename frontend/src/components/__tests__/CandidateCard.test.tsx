import React from 'react';
import { render, screen } from '@testing-library/react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import CandidateCard from '../CandidateCard';

const renderWithDnd = (candidate: any, index: number = 0) => {
    return render(
        <DragDropContext onDragEnd={() => {}}>
            <Droppable droppableId="test">
                {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps}>
                        <CandidateCard candidate={candidate} index={index} />
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </DragDropContext>
    );
};

describe('CandidateCard', () => {
    test('muestra el nombre completo del candidato', () => {
        renderWithDnd({ fullName: 'Jane Smith', averageScore: 4, id: 1, applicationId: 1, currentInterviewStep: 'Test' });
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    test('muestra la cantidad correcta de bolitas de score', () => {
        const { container } = renderWithDnd({ fullName: 'Jane', averageScore: 3, id: 1, applicationId: 1, currentInterviewStep: 'Test' });
        expect(container.querySelectorAll('.score-dot')).toHaveLength(3);
    });

    test('no muestra bolitas cuando el score es 0', () => {
        const { container } = renderWithDnd({ fullName: 'Carlos', averageScore: 0, id: 2, applicationId: 2, currentInterviewStep: 'Test' });
        expect(container.querySelectorAll('.score-dot')).toHaveLength(0);
    });

    test('muestra máximo 5 bolitas', () => {
        const { container } = renderWithDnd({ fullName: 'Test', averageScore: 8, id: 3, applicationId: 3, currentInterviewStep: 'Test' });
        expect(container.querySelectorAll('.score-dot')).toHaveLength(5);
    });

    test('redondea el score', () => {
        const { container } = renderWithDnd({ fullName: 'Test', averageScore: 3.7, id: 4, applicationId: 4, currentInterviewStep: 'Test' });
        expect(container.querySelectorAll('.score-dot')).toHaveLength(4);
    });
});
