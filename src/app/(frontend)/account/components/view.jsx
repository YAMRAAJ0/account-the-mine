import { Modal } from "react-bootstrap";
import { FaRupeeSign } from "react-icons/fa";
import { formatDate, formatTime } from "../../components/dateformate";
import { Card, Col, Row } from "react-bootstrap";
  
  export default function ViewDetail({ showModal, setShowModal, selectedExpense }) {
    return(
   <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Cash Management Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedExpense && (
            <Card>
              <Card.Body>
                <Row className="mb-2">
                  <Col md={6}><strong>Name of Client:</strong> {selectedExpense.nameOfAccount}</Col>
                  <Col md={6}><strong>Total Received Amount:</strong> <FaRupeeSign /> {selectedExpense.initialBalanceAmount?.toFixed(2) || '0.00'}</Col>
                </Row>
                <Row className="mb-2">
                  <Col md={6}><strong>Last Updated Date:</strong> {formatDate(selectedExpense.expenseUpdatedAt)}</Col>
                  <Col md={6}><strong>Last Updated Time:</strong> {formatTime(selectedExpense.expenseUpdatedAt)}</Col>
                </Row>
                <Row className="mb-2">
                  <Col md={6}><strong>Used Amount:</strong> <FaRupeeSign /> {selectedExpense.totalExpense?.toFixed(2) || '0.00'}</Col>
                  <Col md={6}><strong>Remaining Amount:</strong> <FaRupeeSign /> {selectedExpense.remainingAmount?.toFixed(2) || '0.00'}</Col>
                </Row>
                <Row className="mb-2">
                  <Col md={6}><strong>Description:</strong> {selectedExpense.description}</Col>
                </Row>

                {selectedExpense.addExpenseItems?.length > 0 && (
                  <div className="pt-3 border-top border-2 mt-3">
                    <h6 className="text-primary">Cash Management Items:</h6>
                    <div className="ps-3">
                      {selectedExpense.addExpenseItems.map((mainItem, mainIdx) => (
                        <div key={mainIdx} className="mb-3">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="fw-semibold text-capitalize">
                              {mainItem.description} - <FaRupeeSign /> {mainItem.amount?.toFixed(2) || '0.00'} - {formatDate(mainItem.date)}
                            </span>
                          </div>
                          
                          {mainItem.subexpense?.length > 0 && (
                            <div className="ms-4 border-start ps-3">
                              {mainItem.subexpense.map((subItem, subIdx) => (
                                <div key={subIdx} className="mb-2">
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="text-capitalize">
                                      {subItem.description} - <FaRupeeSign /> {subItem.amount?.toFixed(2) || '0.00'} - {formatDate(subItem.date)}
                                    </span>
                                  </div>
                                  
                                  {subItem.addExpense?.length > 0 && (
                                    <div className="ms-4 border-start ps-3">
                                      {subItem.addExpense.map((addItem, addIdx) => (
                                        <div key={addIdx} className="mb-1">
                                          <span className="text-muted">
                                            {addItem.description} - <FaRupeeSign /> {addItem.amount?.toFixed(2) || '0.00'} - {formatDate(addItem.date)}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </Modal.Body>
      </Modal>
    ) 
   }