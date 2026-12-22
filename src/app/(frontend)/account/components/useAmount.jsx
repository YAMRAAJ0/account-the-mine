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

export default function UseAmount({
  expenseItems,
  updateExpense,
  removeSubExpense,
  removeAddExpense,
  addExpense,
  isSubmitting,
}) {
  const removeExpenseItem = (index) => {
    const updatedItems = [...expenseItems];
    updatedItems.splice(index, 1);
    updateExpense('main', '', '', '', 'items', updatedItems);
  };

  return (
    <>
       <h3 className="mb-3">💰 Use Amount</h3>
      <div className="p-3 bg-light rounded shadow-sm">
        {expenseItems.map((item, index) => (
          <Card className="mb-4 shadow-sm" key={item.id}>
            <Card.Body>
              <h5 className="mb-3 text-dark">Main Account #{index + 1}</h5>
              <div className="row g-3 align-items-center">
                <div className="col-md-4">
                  <InputGroup>
                    <InputGroup.Text>
                      <FaRupeeSign />
                    </InputGroup.Text>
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
                    <InputGroup.Text>
                      <FaCalendarAlt />
                    </InputGroup.Text>
                    <Form.Control
                      type="date"
                      value={item.date}
                      onChange={(e) =>
                        updateExpense('main', item.id, '', '', 'date', e.target.value)
                      }
                      required
                    />
                  </InputGroup>
                </div>
                <div className="col-md-4 d-flex align-items-center">
                  <InputGroup>
                    <InputGroup.Text>
                      <FaAlignJustify />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) =>
                        updateExpense('main', item.id, '', '', 'description', e.target.value)
                      }
                      required
                    />
                  </InputGroup>
                  <Button
                    variant="outline-danger"
                    onClick={() => removeExpenseItem(index)}
                    className="ms-2"
                  >
                    <FaTrash />
                  </Button>
                </div>
              </div>

              {/* Sub-Expenses */}
              {(item.subexpense || []).map((sub, subIndex) => (
                <Card className="mt-4 ms-3 border-start border-3 border-primary ps-3" key={sub.id}>
                  <Card.Body>
                    <h6 className="text-secondary mb-3">Sub Expense #{subIndex + 1}</h6>
                    <div className="row g-3 align-items-center">
                      <div className="col-md-4">
                        <InputGroup>
                          <InputGroup.Text>
                            <FaRupeeSign />
                          </InputGroup.Text>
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
                          <InputGroup.Text>
                            <FaCalendarAlt />
                          </InputGroup.Text>
                          <Form.Control
                            type="date"
                            value={sub.date}
                            onChange={(e) =>
                              updateExpense('sub', item.id, sub.id, '', 'date', e.target.value)
                            }
                            required
                          />
                        </InputGroup>
                      </div>
                      <div className="col-md-4 d-flex align-items-center">
                        <InputGroup>
                          <InputGroup.Text>
                            <FaAlignJustify />
                          </InputGroup.Text>
                          <Form.Control
                            type="text"
                            placeholder="Sub Description"
                            value={sub.description}
                            onChange={(e) =>
                              updateExpense('sub', item.id, sub.id, '', 'description', e.target.value)
                            }
                            required
                          />
                        </InputGroup>
                        <Button
                          variant="outline-danger"
                          onClick={() => removeSubExpense(item.id, subIndex)}
                          className="ms-2"
                        >
                          <FaTrash />
                        </Button>
                      </div>
                    </div>

                    {/* Additional Expense */}
                    {(sub.addExpense || []).map((add, addIndex) => (
                      <Card className="mt-3 ms-3 border-start border-2 border-info ps-3" key={add.id}>
                        <Card.Body>
                          <small className="text-info">Additional #{addIndex + 1}</small>
                          <div className="row g-3 align-items-center mt-2">
                            <div className="col-md-4">
                              <InputGroup>
                                <InputGroup.Text>
                                  <FaRupeeSign />
                                </InputGroup.Text>
                                <Form.Control
                                  type="number"
                                  placeholder="Additional Amount"
                                  value={add.amount}
                                  onChange={(e) =>
                                    updateExpense('add', item.id, sub.id, add.id, 'amount', e.target.value)
                                  }
                                  required
                                />
                              </InputGroup>
                            </div>
                            <div className="col-md-4">
                              <InputGroup>
                                <InputGroup.Text>
                                  <FaCalendarAlt />
                                </InputGroup.Text>
                                <Form.Control
                                  type="date"
                                  value={add.date}
                                  onChange={(e) =>
                                    updateExpense('add', item.id, sub.id, add.id, 'date', e.target.value)
                                  }
                                  required
                                />
                              </InputGroup>
                            </div>
                            <div className="col-md-4 d-flex align-items-center">
                              <InputGroup>
                                <InputGroup.Text>
                                  <FaAlignJustify />
                                </InputGroup.Text>
                                <Form.Control
                                  type="text"
                                  placeholder="Additional Description"
                                  value={add.description}
                                  onChange={(e) =>
                                    updateExpense('add', item.id, sub.id, add.id, 'description', e.target.value)
                                  }
                                  required
                                />
                              </InputGroup>
                              <Button
                                variant="outline-danger"
                                onClick={() => removeAddExpense(item.id, sub.id, addIndex)}
                                className="ms-2"
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}

                    <Button
                      variant="outline-info"
                      onClick={() => addExpense('add', item.id, sub.id)}
                      className="mt-3"
                    >
                      <FaPlus /> Add Additional
                    </Button>
                  </Card.Body>
                </Card>
              ))}

              <div className="mt-3">
                <Button
                  variant="outline-secondary"
                  onClick={() => addExpense('sub', item.id, '')}
                >
                  <FaPlus /> Add Sub Amount
                </Button>
              </div>
            </Card.Body>
          </Card>
        ))}

        <div className="mt-4 d-flex gap-3 flex-wrap">
          <Button variant="success" onClick={() => addExpense('main', '', '')}>
            <FaPlus /> Add Main Amount
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? (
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
            Save Cash
          </Button>
        </div>
      </div>
    </>
  );
}
