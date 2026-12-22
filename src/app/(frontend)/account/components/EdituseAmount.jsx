import React from 'react';
import {
  FaRupeeSign,
  FaCalendarAlt,
  FaAlignJustify,
  FaTrash,
  FaPlus,
} from 'react-icons/fa';
import { Form, InputGroup, Button, Spinner, Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave as faSaveIcon } from '@fortawesome/free-solid-svg-icons';

export default function EditUseAmount({
  expenseItems,
  updateExpense,
  removeSubExpense,
  removeAddExpense,
  addExpense,
  saveChanges,
  saving,
}) {
  const removeExpenseItem = (index) => {
    const updatedItems = [...expenseItems];
    updatedItems.splice(index, 1);
    updateExpense('main', '', '', '', 'items', updatedItems);
  };

  
  return (
    <div className="mt-4">
      <h3 className="mb-3">💰 Use Amount</h3>

      {expenseItems.map((item, index) => (
        <Card className="mb-4 shadow-sm" key={item.id}>
          <Card.Body>
            <h5 className="mb-3">Main Amount #{index + 1}</h5>
            <div className="row g-3 align-items-center">
              <div className="col-md-4">
                <InputGroup>
                  <InputGroup.Text><FaRupeeSign /></InputGroup.Text>
                  <Form.Control
                    type="number"
                    placeholder="Amount"
                    value={item.amount}
                    onChange={(e) =>
                      updateExpense('main', item.id, '', '', 'amount', e.target.value)
                    }
                    required
                  />
                </InputGroup>
              </div>
              <div className="col-md-4">
                <InputGroup>
                  <InputGroup.Text><FaCalendarAlt /></InputGroup.Text>
                  <Form.Control
                    type="date"
                    value={item.date ? new Date(item.date).toISOString().split('T')[0] : ''}
                    onChange={(e) =>
                      updateExpense('main', item.id, '', '', 'date', e.target.value)
                    }
                    required
                  />
                </InputGroup>
              </div>
              <div className="col-md-4">
                <InputGroup>
                  <InputGroup.Text><FaAlignJustify /></InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) =>
                      updateExpense('main', item.id, '', '', 'description', e.target.value)
                    }
                    required
                  />
                  <Button
                    variant="outline-danger"
                    onClick={() => removeExpenseItem(index)}
                    className="ms-2"
                    title="Remove Main"
                  >
                    <FaTrash />
                  </Button>
                </InputGroup>
              </div>
            </div>

            {item.subexpense.map((sub, subIndex) => (
              <Card className="mt-3 ms-3 border-start border-3 border-primary" key={sub.id}>
                <Card.Body>
                  <h6 className="mb-3">Sub Amount #{subIndex + 1}</h6>
                  <div className="row g-3 align-items-center">
                    <div className="col-md-4">
                      <InputGroup>
                        <InputGroup.Text><FaRupeeSign /></InputGroup.Text>
                        <Form.Control
                          type="number"
                          placeholder="Sub Amount"
                          value={sub.amount}
                          onChange={(e) =>
                            updateExpense('sub', item.id, sub.id, '', 'amount', e.target.value)
                          }
                          required
                        />
                      </InputGroup>
                    </div>
                    <div className="col-md-4">
                      <InputGroup>
                        <InputGroup.Text><FaCalendarAlt /></InputGroup.Text>
                        <Form.Control
                          type="date"
                          value={sub.date ? new Date(sub.date).toISOString().split('T')[0] : ''}
                          onChange={(e) =>
                            updateExpense('sub', item.id, sub.id, '', 'date', e.target.value)
                          }
                          required
                        />
                      </InputGroup>
                    </div>
                    <div className="col-md-4">
                      <InputGroup>
                        <InputGroup.Text><FaAlignJustify /></InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Sub Description"
                          value={sub.description}
                          onChange={(e) =>
                            updateExpense('sub', item.id, sub.id, '', 'description', e.target.value)
                          }
                          required
                        />
                        <Button
                          variant="outline-danger"
                          onClick={() => removeSubExpense(item.id, subIndex)}
                          className="ms-2"
                          title="Remove Sub"
                        >
                          <FaTrash />
                        </Button>
                      </InputGroup>
                    </div>
                  </div>

                  {/* Additional Amounts */}
                  {sub.addExpense.map((add, addIndex) => (
                    <Card
                      className="mt-3 ms-3 border-start border-3 border-success"
                      key={add.id}
                    >
                      <Card.Body>
                        <h6>Additional #{addIndex + 1}</h6>
                        <div className="row g-3 align-items-center">
                          <div className="col-md-4">
                            <InputGroup>
                              <InputGroup.Text><FaRupeeSign /></InputGroup.Text>
                              <Form.Control
                                type="number"
                                placeholder="Additional Amount"
                                value={add.amount}
                                onChange={(e) =>
                                  updateExpense(
                                    'add',
                                    item.id,
                                    sub.id,
                                    add.id,
                                    'amount',
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </InputGroup>
                          </div>
                          <div className="col-md-4">
                            <InputGroup>
                              <InputGroup.Text><FaCalendarAlt /></InputGroup.Text>
                              <Form.Control
                                type="date"
                                value={add.date ? new Date(add.date).toISOString().split('T')[0] : ''}
                                onChange={(e) =>
                                  updateExpense(
                                    'add',
                                    item.id,
                                    sub.id,
                                    add.id,
                                    'date',
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </InputGroup>
                          </div>
                          <div className="col-md-4">
                            <InputGroup>
                              <InputGroup.Text><FaAlignJustify /></InputGroup.Text>
                              <Form.Control
                                type="text"
                                placeholder="Additional Description"
                                value={add.description}
                                onChange={(e) =>
                                  updateExpense(
                                    'add',
                                    item.id,
                                    sub.id,
                                    add.id,
                                    'description',
                                    e.target.value
                                  )
                                }
                                required
                              />
                              <Button
                                variant="outline-danger"
                                onClick={() => removeAddExpense(item.id, sub.id, addIndex)}
                                className="ms-2"
                                title="Remove Additional"
                              >
                                <FaTrash />
                              </Button>
                            </InputGroup>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  ))}

                  <Button
                    variant="outline-success"
                    onClick={() => addExpense('add', item.id, sub.id)}
                    className="mt-3"
                  >
                    <FaPlus /> Add Additional Amount
                  </Button>
                </Card.Body>
              </Card>
            ))}

            <div className="mt-3">
              <Button
                variant="outline-primary"
                onClick={() => addExpense('sub', item.id, '')}
              >
                <FaPlus /> Add Sub Amount
              </Button>
            </div>
          </Card.Body>
        </Card>
      ))}

      <div className="d-flex gap-3 mt-4">
        <Button variant="outline-primary" onClick={() => addExpense('main', '', '')}>
          <FaPlus /> Add Main Amount
        </Button>
        <Button variant="primary" onClick={saveChanges} disabled={saving}>
          {saving ? (
            <Spinner
              as="span"
              animation="border"
              size="sm"
              role="status"
              aria-hidden="true"
              className="me-2"
            />
          ) : (
            <FontAwesomeIcon icon={faSaveIcon} className="me-2" />
          )}
          Save Changes
        </Button>
      </div>
    </div>
  );
}
