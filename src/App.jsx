// creates React component(A js function that returns UI)
// *** Uppercase = react components, Lowercase: html elements
// jsx = special syntax that React understands and later converts into real HTML
// need div since, React expects a component to return one root element.
import Computers from "./pages/Computers"; // Go to another file, get the Computers component, and let me use it here.

function App() {
  return <Computers />; // whatever that component returns gets displayed(calling react component)
}
export default App;

/*
main.jsx
      ↓
App.jsx
      ↓
Computers.jsx
      ↓
<h1>Computer Inventory</h1>



App
│
├── Computers
├── Audit
├── Login
└── Settings
*/