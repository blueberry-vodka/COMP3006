import React from 'react';
import { render } from '@testing-library/react';
import Table from './Table';

describe('Table Component', () => {
  const mockColumns = [
    { name: 'ID', field: 'id' },
    { name: 'Name', field: 'user.name' },
    { name: 'Email', field: 'contact.email' },
    { name: 'Status', field: 'status', render: (row) => <span className="status">{row.status}</span> }
  ];

  const mockData = [
    { 
      id: 1, 
      user: { name: 'John Doe' }, 
      contact: { email: 'john@example.com' }, 
      status: 'active' 
    },
    { 
      id: 2, 
      user: { name: 'Jane Smith' }, 
      contact: { email: 'jane@example.com' }, 
      status: 'inactive' 
    }
  ];

  it('should render table headers correctly', () => {
    const { getByText } = render(<Table columns={mockColumns} data={[]} />);
    
    mockColumns.forEach(column => {
      expect(getByText(column.name)).toBeInTheDocument();
    });
  });

  it('should display "No Data" when data is empty', () => {
    const { getByText } = render(<Table columns={mockColumns} data={[]} />);
    expect(getByText('Not Data')).toBeInTheDocument();
  });

  it('should render table rows with correct data', () => {
    const { getByText, getAllByRole } = render(
      <Table columns={mockColumns} data={mockData} />
    );
    
    const rows = getAllByRole('row');
    expect(rows).toHaveLength(mockData.length );
    
    expect(getByText('1')).toBeInTheDocument();
    expect(getByText('John Doe')).toBeInTheDocument();
    expect(getByText('john@example.com')).toBeInTheDocument();
    expect(getByText('active')).toBeInTheDocument();
  });

  it('should handle nested object fields correctly', () => {
    const { getByText } = render(
      <Table columns={mockColumns} data={mockData} />
    );
    
    expect(getByText('Jane Smith')).toBeInTheDocument();
    expect(getByText('jane@example.com')).toBeInTheDocument();
  });

  it('should use custom render function when provided', () => {
    const { getByText } = render(
      <Table columns={mockColumns} data={mockData} />
    );
    
    const statusElement = getByText('active');
    expect(statusElement).toHaveClass('status');
  });

  it('should apply custom body className', () => {
    const { container } = render(
      <Table 
        columns={mockColumns} 
        data={mockData} 
        bodyClassName="custom-body" 
      />
    );
    
    const tbody = container.querySelector('.tbody');
    expect(tbody).toHaveClass('custom-body');
  });

  it('should handle missing data with "--" placeholder', () => {
    const incompleteData = [{ id: 3, user: { name: 'Test' } }];
    const { getByText } = render(
      <Table columns={mockColumns} data={incompleteData} />
    );
    
    expect(getByText('--')).toBeInTheDocument();
  });

  it('should apply column-specific className', () => {
    const customColumns = [
      { name: 'ID', field: 'id', className: 'id-column' },
      { name: 'Name', field: 'name' }
    ];
    
    const { container } = render(
      <Table columns={customColumns} data={mockData} />
    );
    
    const idColumn = container.querySelector('.id-column');
    expect(idColumn).toBeInTheDocument();
  });
});
