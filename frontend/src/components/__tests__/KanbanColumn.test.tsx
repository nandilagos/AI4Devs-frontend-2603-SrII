import React from 'react';
import { render, screen } from '@testing-library/react';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from '../KanbanColumn';
import { Candidate } from '../../services/positionService';

const renderWithDnd = (props: any) => {
    return render(
        <DragDropContext onDragEnd={() => {}}>
            <KanbanColumn {...props} />
        </DragDropContext>
    );
};

const mockCandidates: Candidate[] = [
    { fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4, id: 1, applicationId: 1 },
    { fullName: 'John Doe', currentInterviewStep: 'Technical Interview', averageScore: 3, id: 2, applicationId: 2 },
];

describe('KanbanColumn', () => {
    test('muestra el nombre de la fase', () => {
        renderWithDnd({ stepId: 1, stepName: 'Technical Interview', candidates: mockCandidates });
        expect(screen.getByText('Technical Interview')).toBeInTheDocument();
    });

    test('renderiza tarjetas de candidatos', () => {
        renderWithDnd({ stepId: 1, stepName: 'Technical Interview', candidates: mockCandidates });
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    test('funciona sin candidatos', () => {
        renderWithDnd({ stepId: 1, stepName: 'Initial Screening', candidates: [] });
        expect(screen.getByText('Initial Screening')).toBeInTheDocument();
    });
});
