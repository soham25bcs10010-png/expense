import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';

// --- STYLES ---
const css = `
  body { font-family: sans-serif; background: #f4f4f9; margin: 0; padding: 20px; }
  .app-container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
  nav { display: flex; gap: 20px; margin-bottom: 20px; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
  .card { border: 1px solid #eee; padding: 15px; border-radius: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
  .income { border-left: 5px solid green; }
  .expense { border-left: 5px solid red; }
  .form-group { margin-bottom: 15px; }
  input, select { width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
  button { background: #007bff; color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; width: 100%; }
  .stats { display: flex; justify-content: space-between; background: #eef2f3; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
  .error { color: red; font-size: 12px; }
`;

// --- CONTEXT ---
const FinanceContext = createContext();

const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(JSON.parse(localStorage.getItem('data')) || []);
  const budget = 50000;

  useEffect(() => localStorage.setItem('data', JSON.stringify(transactions)), [transactions]);

  const addTx = (data) => setTransactions([{ ...data, id: Date.now(), amount: parseFloat(data.amount) }, ...transactions]);
  const deleteTx = (id) => setTransactions(transactions.filter(t => t.id !== id));

  const totals = transactions.reduce((acc, t) => {
    t.type === 'income' ? acc.inc += t.amount : acc.exp += t.amount;
    return acc;
  }, { inc: 0, exp: 0 });

  return (
    <FinanceContext.Provider value={{ transactions, budget, addTx, deleteTx, totals }}>
      <style>{css}</style>
      {children}
    </FinanceContext.Provider>
  );
};

// --- PAGES ---
const Dashboard = () => {
  const { transactions, totals, budget, deleteTx } = useContext(FinanceContext);
  return (
    <div>
      <div className="stats">
        <div><strong>Income:</strong> ₹{totals.inc}</div>
        <div><strong>Expense:</strong> ₹{totals.exp}</div>
        <div><strong>Balance:</strong> ₹{totals.inc - totals.exp}</div>
      </div>
      
      <p>Budget Used: ₹{totals.exp} / ₹{budget}</p>
      <progress value={totals.exp} max={budget} style={{ width: '100%' }}></progress>

      <h3>Transactions</h3>
      {transactions.map(t => (
        <div key={t.id} className={`card ${t.type}`}>
          <div>
            <strong>{t.title}</strong> <small>({t.category})</small>
            <div style={{ fontSize: '12px', color: '#666' }}>{t.date}</div>
          </div>
          <div>
            <span style={{ fontWeight: 'bold' }}>{t.type === 'income' ? '+' : '-'}₹{t.amount}</span>
            <button onClick={() => deleteTx(t.id)} style={{ marginLeft: '10px', background: 'red', width: 'auto' }}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
};

const AddTransaction = () => {
  const { addTx } = useContext(FinanceContext);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => {
    addTx(data);
    navigate('/');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="form-group">
        <input {...register("title", { required: true })} placeholder="Title" />
        {errors.title && <span className="error">Title is required</span>}
      </div>
      <div className="form-group">
        <input type="number" {...register("amount", { required: true })} placeholder="Amount" />
        {errors.amount && <span className="error">Amount is required</span>}
      </div>
      <div className="form-group">
        <select {...register("category")}>
          <option value="Food">Food</option>
          <option value="Rent">Rent</option>
          <option value="Shopping">Shopping</option>
          <option value="Salary">Salary</option>
        </select>
      </div>
      <div className="form-group">
        <select {...register("type")}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="form-group">
        <input type="date" {...register("date", { required: true })} />
      </div>
      <button type="submit">Add Transaction</button>
    </form>
  );
};

// --- MAIN APP ---
export default function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <div className="app-container">
          <nav>
            <Link to="/">Dashboard</Link>
            <Link to="/add">Add Transaction</Link>
          </nav>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddTransaction />} />
          </Routes>
        </div>
      </BrowserRouter>
    </FinanceProvider>
  );
}