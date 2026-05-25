import React, { useMemo, useState } from 'react';
import { Card, Container, Row, Col, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

type Position = {
    id: number;
    title: string;
    manager: string;
    deadline: string;
    status: 'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador';
};

// Nota: la lista usa datos de ejemplo alineados con las posiciones realmente
// sembradas en el backend (no existe endpoint para listarlas). Los ids deben
// coincidir con posiciones existentes para que "Ver proceso" cargue el detalle.
const mockPositions: Position[] = [
    { id: 1, title: 'Senior Full-Stack Engineer', manager: 'John Doe', deadline: '2026-06-30', status: 'Abierto' },
    { id: 2, title: 'Data Scientist', manager: 'Jane Smith', deadline: '2026-12-31', status: 'Abierto' }
];

const STATUS_OPTIONS: Position['status'][] = ['Abierto', 'Contratado', 'Cerrado', 'Borrador'];

const Positions: React.FC = () => {
    const navigate = useNavigate();

    const [titleFilter, setTitleFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [managerFilter, setManagerFilter] = useState('');

    // Opciones de manager derivadas de los datos, para no quedar desincronizadas.
    const managerOptions = useMemo(
        () => Array.from(new Set(mockPositions.map(p => p.manager))),
        []
    );

    const filteredPositions = useMemo(() => {
        return mockPositions.filter(position => {
            const matchesTitle = position.title.toLowerCase().includes(titleFilter.trim().toLowerCase());
            // Filtro de fecha: deadline en o antes de la fecha elegida (≤).
            const matchesDate = !dateFilter || position.deadline <= dateFilter;
            const matchesStatus = !statusFilter || position.status === statusFilter;
            const matchesManager = !managerFilter || position.manager === managerFilter;
            return matchesTitle && matchesDate && matchesStatus && matchesManager;
        });
    }, [titleFilter, dateFilter, statusFilter, managerFilter]);

    return (
        <Container className="mt-5">
            <h2 className="text-center mb-4">Posiciones</h2>
            <Row className="mb-4">
                <Col md={3}>
                    <Form.Control
                        type="text"
                        placeholder="Buscar por título"
                        aria-label="Buscar por título"
                        value={titleFilter}
                        onChange={e => setTitleFilter(e.target.value)}
                    />
                </Col>
                <Col md={3}>
                    <Form.Control
                        type="date"
                        placeholder="Buscar por fecha"
                        aria-label="Buscar por fecha"
                        value={dateFilter}
                        onChange={e => setDateFilter(e.target.value)}
                    />
                </Col>
                <Col md={3}>
                    <Form.Control
                        as="select"
                        aria-label="Filtrar por estado"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="">Estado</option>
                        {STATUS_OPTIONS.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </Form.Control>
                </Col>
                <Col md={3}>
                    <Form.Control
                        as="select"
                        aria-label="Filtrar por manager"
                        value={managerFilter}
                        onChange={e => setManagerFilter(e.target.value)}
                    >
                        <option value="">Manager</option>
                        {managerOptions.map(manager => (
                            <option key={manager} value={manager}>{manager}</option>
                        ))}
                    </Form.Control>
                </Col>
            </Row>
            <Row>
                {filteredPositions.length === 0 ? (
                    <Col>
                        <p className="text-center text-muted">No se encontraron posiciones con los filtros seleccionados.</p>
                    </Col>
                ) : (
                    filteredPositions.map((position) => (
                        <Col md={4} key={position.id} className="mb-4">
                            <Card className="shadow-sm">
                                <Card.Body>
                                    <Card.Title>{position.title}</Card.Title>
                                    <Card.Text>
                                        <strong>Manager:</strong> {position.manager}<br />
                                        <strong>Deadline:</strong> {position.deadline}
                                    </Card.Text>
                                    <span className={`badge ${position.status === 'Abierto' ? 'bg-warning' : position.status === 'Contratado' ? 'bg-success' : position.status === 'Borrador' ? 'bg-secondary' : 'bg-warning'} text-white`}>
                                        {position.status}
                                    </span>
                                    <div className="d-flex justify-content-between mt-3">
                                        <Button variant="primary" onClick={() => navigate(`/position/${position.id}`)}>Ver proceso</Button>
                                        <Button variant="secondary">Editar</Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))
                )}
            </Row>
        </Container>
    );
};

export default Positions;
