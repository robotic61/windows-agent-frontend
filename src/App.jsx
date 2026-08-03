// creates React component(A js function that returns UI)
// *** Uppercase = react components, Lowercase: html elements
// jsx = special syntax that React understands and later converts into real HTML
// need div since, React expects a component to return one root element.
function App() {
  return (
    <div>
      <h1>Computer Inventory System</h1>
      <p>Welcome to the company computer inventory webpage.</p>
    </div>
  );
}

export default App;