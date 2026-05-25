import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Positions from '../Positions';

// Mock de useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate,
}));

describe('Positions', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
    });

    test('renderiza las tarjetas de posiciones', () => {
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );
        expect(screen.getByText('Senior Full-Stack Engineer')).toBeInTheDocument();
        expect(screen.getByText('Data Scientist')).toBeInTheDocument();
    });

    test('cada posición tiene un botón "Ver proceso"', () => {
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );
        const buttons = screen.getAllByText('Ver proceso');
        expect(buttons).toHaveLength(2);
    });

    test('clic en "Ver proceso" navega a /position/:id con el id correcto', () => {
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );
        const buttons = screen.getAllByText('Ver proceso');

        fireEvent.click(buttons[0]);
        expect(mockNavigate).toHaveBeenCalledWith('/position/1');

        fireEvent.click(buttons[1]);
        expect(mockNavigate).toHaveBeenCalledWith('/position/2');
    });
});

describe('Positions - Filtros', () => {
    const renderPositions = () =>
        render(
            <MemoryRouter>
                <Positions />
            </MemoryRouter>
        );

    test('filtra por título (parcial, sin distinguir mayúsculas)', () => {
        renderPositions();
        fireEvent.change(screen.getByPlaceholderText('Buscar por título'), {
            target: { value: 'data' },
        });
        expect(screen.getByText('Data Scientist')).toBeInTheDocument();
        expect(screen.queryByText('Senior Full-Stack Engineer')).not.toBeInTheDocument();
    });

    test('filtra por estado (coincidencia exacta)', () => {
        renderPositions();
        // Ambas posiciones están "Abierto"; filtrar por "Cerrado" no deja ninguna
        fireEvent.change(screen.getByLabelText('Filtrar por estado'), {
            target: { value: 'Cerrado' },
        });
        expect(screen.queryByText('Senior Full-Stack Engineer')).not.toBeInTheDocument();
        expect(screen.queryByText('Data Scientist')).not.toBeInTheDocument();
    });

    test('filtra por manager (coincidencia exacta)', () => {
        renderPositions();
        fireEvent.change(screen.getByLabelText('Filtrar por manager'), {
            target: { value: 'John Doe' },
        });
        expect(screen.getByText('Senior Full-Stack Engineer')).toBeInTheDocument();
        expect(screen.queryByText('Data Scientist')).not.toBeInTheDocument();
    });

    test('filtra por fecha: muestra deadlines en o antes de la fecha elegida', () => {
        // Deadlines de ejemplo: Senior Full-Stack Engineer = 2026-06-30, Data Scientist = 2026-12-31
        renderPositions();
        const dateInput = screen.getByLabelText('Buscar por fecha');

        // Fecha anterior a ambos deadlines → no muestra ninguna
        fireEvent.change(dateInput, { target: { value: '2026-01-01' } });
        expect(screen.queryByText('Senior Full-Stack Engineer')).not.toBeInTheDocument();
        expect(screen.queryByText('Data Scientist')).not.toBeInTheDocument();

        // Fecha entre ambos deadlines → solo la de deadline más temprano (filtrado parcial)
        fireEvent.change(dateInput, { target: { value: '2026-06-30' } });
        expect(screen.getByText('Senior Full-Stack Engineer')).toBeInTheDocument();
        expect(screen.queryByText('Data Scientist')).not.toBeInTheDocument();

        // Fecha posterior a ambos deadlines → muestra ambas
        fireEvent.change(dateInput, { target: { value: '2026-12-31' } });
        expect(screen.getByText('Senior Full-Stack Engineer')).toBeInTheDocument();
        expect(screen.getByText('Data Scientist')).toBeInTheDocument();
    });

    test('combina filtros con lógica AND', () => {
        renderPositions();
        // "engineer" coincide con Senior Full-Stack Engineer (manager John Doe)
        fireEvent.change(screen.getByPlaceholderText('Buscar por título'), {
            target: { value: 'engineer' },
        });
        // ...pero filtrando por manager Jane Smith no queda ninguna
        fireEvent.change(screen.getByLabelText('Filtrar por manager'), {
            target: { value: 'Jane Smith' },
        });
        expect(screen.queryByText('Senior Full-Stack Engineer')).not.toBeInTheDocument();
        expect(screen.queryByText('Data Scientist')).not.toBeInTheDocument();
    });

    test('muestra un mensaje cuando ninguna posición coincide', () => {
        renderPositions();
        fireEvent.change(screen.getByPlaceholderText('Buscar por título'), {
            target: { value: 'xyz-no-existe' },
        });
        expect(screen.getByText(/no se encontraron posiciones/i)).toBeInTheDocument();
    });
});
