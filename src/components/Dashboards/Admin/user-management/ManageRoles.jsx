import React, { useState } from 'react';
import { Table, Button, Modal, Input, Space } from 'antd';

const ManageRoles = () => {
  // Mock data
  const [roles, setRoles] = useState([
    { id: 1, name: 'aezop-freelance' },
    { id: 2, name: 'aezop-client' },
    { id: 3, name: 'aezop-admin' },
  ]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRole, setNewRole] = useState('');

  // Table columns
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Role Name',
      dataIndex: 'name',
      key: 'name',
    },
  ];

  // Add role handler
  const handleAddRole = () => {
    if (newRole.trim() === '') return;
    const newId = roles.length ? Math.max(...roles.map(r => r.id)) + 1 : 1;
    setRoles([...roles, { id: newId, name: newRole }]);
    setNewRole('');
    setIsModalVisible(false);
  };

  return (
    <div style={{ padding: '20px' }}>
      <Space style={{ marginBottom: '20px' }}>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Add Role
        </Button>
      </Space>

      <Table
        dataSource={roles}
        columns={columns}
        rowKey="id"
        pagination={false}
      />

      <Modal
        title="Add New Role"
        visible={isModalVisible}
        onOk={handleAddRole}
        onCancel={() => setIsModalVisible(false)}
        okText="Add"
      >
        <Input
          placeholder="Enter role name"
          value={newRole}
          onChange={e => setNewRole(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default ManageRoles;
