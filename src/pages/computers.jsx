import {Box, Button} from "@mui/material";
// Go to the Material UI library and bring me the Button component.
import PageTitle from "../components/PageTitle";
import ComputersDialog from "../dialogs/ComputersDialog";
import {DataGrid} from "@mui/x-data-grid"; // Get the DataGrid component from the MUI Data Grid package so this file can use it.
// Import React Hooks:
import {useEffect, useState} from "react"; // useState is a function (Stores changing data)
// useEffect is a React Hook that runs code after a component has rendered.
// useEffect lets you tell React when to run some code.
// Its purpose is to perform side effects—things that happen in addition to rendering the UI. (Ex. Fetch data from an API)
// React is the painter, and it doesn't know when to repaint unless we tell it.

/*
rows → an array because there can be many computers.
Each item → an object representing one computer.
id → unique identifier required by Data Grid.
computer_name → one property of that computer.
*/

// Outside the component, Things that never change(so we only need to create the array once)

// rows = What data do I have?
// columns = How should that data be displayed?

function Computers() {
    // React expects one parent element to be returned(Only one thing).
    // React realized that sometimes you don't actually want an extra <div> in your HTML,
    // so they introduced a Fragment, <> and </> are shorthand for a React Fragment.
    // If you only have one element, you can return it directly.
    
    // change from normal js variable to react state.
    // connects state to that specific Computers component.
    // rows belongs to this Computers component.
    // Calling setRows() updates the rows state. => Because technically setRows() doesn't mean the value changed. It is the function that requests React to update the state. Then React performs the re-render.
    // React then re-renders the Computers component with the new rows value.
    const [rows, setRows] = useState([]); // initially no data => no computers loaded yet. The backend will fill the array after fetchComputers() completes.

    const [selectedComputer, setSelectedComputer] = useState(null); // When the user double-clicks a row, we need to remember which computer was clicked.
    const [dialogOpen, setDialogOpen] = useState(false);
    // initially no computer selected(null), and dialog closed(false).
    /*
    Double-click row
        ↓
    handleRowDoubleClick(params)
        ↓
    params.row contains the clicked computer
        ↓
    selectedComputer is updated
        ↓
    dialogOpen becomes true
    */
   const [departments, setDepartments] = useState([]); // state for keeping departments data. initially empty.
   // This moves the department list to the parent page, where both the DataGrid and ComputersDialog will eventually be able to use it.


   // move column inside component to use the departments state.
   const columns = [
        {
            field: "computer_name", // Look for a property named computer_name in each row object.
            headerName: "Computer Name", // This is simply what the user sees at the top of the table.
            // Displayed to the user as: Computer Name, The database field name and the user-friendly column heading don't have to be the same.
            width: 250 // This column should be 250 pixels wide.
        },
        {
            field: "dept",
            headerName: "Department",
            width: 140,
            // value is the value of the field "dept"
            valueGetter: (value) => { // Before displaying this cell, let me decide what value should be shown. Don't display the raw value. Let me calculate what to display.
                const department = departments.find(
                    (department) => department.id === value
                ); // loops through one element of the array at a time and returns the matched item.

                return department?.code ?? ""; // returns the matched department id code(eg. IT)
            } // { id: 18, code: "IT" }

            /*
            Eg: Departments:
            [
                { id: 18, code: "IT" },
                { id: 43, code: "CE" },
                { id: 52, code: "BD" }
            ]

            column.valueGetter(52);
            */
        },
        {
            field: "com_type",
            headerName: "Computer Type",
            width: 150
        },
        {
            field: "brand",
            headerName: "Brand",
            width: 230
        },
        {
            field: "model",
            headerName: "Model",
            width: 220
        },
        {
            field: "os",
            headerName: "Operating System",
            width: 220
        },
        {
            field: "serial_no",
            headerName: "Serial No.",
            width: 200
        },
        {
            field: "asset",
            headerName: "Asset",
            width: 180
        }

    ];
   // When a user double-clicks a Data Grid row, MUI gives us information about that row through params.
   function handleRowDoubleClick(params) { // React/MUI creates params object and pass into my function
    setSelectedComputer(params.row); // params.row is all field(property) containing json data of that row.
    // stores the full clicked computer object in state.
    setDialogOpen(true);
    /*
    params.row example:
    {
    id: 2,
    computer_name: "TEST-PC-01",
    dept: "IT",
    com_type: "Laptop",
    brand: "Dell",
    model: "Latitude 5420",
    os: "Windows 11 Pro",
    serial_no: "TESTPC0001",
    asset: "IT-0001"
    }
    */
   }

   // set dialogOpen state to false so when rerender the open is false in the ComputersDialog(no Dialog open since false)
   function handleDialogClose() {
        setDialogOpen(false);
   }

   /*
   After a successful update, do not call GET /computers again.
   Instead: (So we don't waste server space)

    ComputersDialog
        ↓
    has updated formData(data saved to the database)
        ↓
    passes formData back to Computers.jsx
        ↓
    Computers.jsx uses setRows()
        ↓
    only that row changes in the frontend
   */
  // This updates only the frontend state and makes the DataGrid re-render without fetching /computers again.
   // create a function in Computers.jsx that receives the updated formData
   function handleSaveSuccess(updatedComputer) { //updatedComputer is the dialog's formData. (object of that row)
        const updatedRows = rows.map((row) => { // loop through every rows in Computers list page, 
        // for each row array of object rows, so each row is each object.
            if (row.serial_no === updatedComputer.serial_no) {// Is this the row for the computer we just edited?
                return updatedComputer; // replace that old row with the new edited data row(object).
            }
            return row; // else keep the existing row unchanged.
        });

        setRows(updatedRows); // updates the DataGrid(rerenders)
   }

    async function fetchComputers() {
        // to send and receive data asynchronously over the network by making HTTP requests
        const response = await fetch("http://192.168.16.40:3070/computers"); // default is GET.
        // const response = await fetch("http://localhost:3070/computers");
        // response returns HTTP response object, containing things like status, headers and body
        // reads the JSON response body and converts it into JavaScript data (JavaScript array of objects).
        const data = await response.json();

        // console.log(data);

        setRows(data); 
        // Store the fetched data in React state.
        // React then re-renders the Computers component using the updated rows.
        // replace the current rows with this new array
        /*
        Store the new rows
                ↓
        Re-render Computers()
                ↓
        Update the DataGrid
        */
    }

    // we use to only fetch data from API, only when calling component for the first time,
    // so we dont call fetch and setRows(data) everytime it will rerender again due to setRows(data),
    // and rerender with the same data and calls fetch and rerender again. Causing a loop
    // runs the function the first time the component is called only.
    useEffect(() => {
        fetchComputers();
    }, []); // [] = empty dependency array, Run this effect only once, when the component first appears.
    // React knows: "This effect has an empty dependency array, so I'll only run it after the first render."
    // first argument: function/arrow function => What should I do?
    // second argument: tells => When should I do it?
    // React decides when to run that function based on the second argument (the dependency array)

    useEffect(() => {
    async function loadDepartments() {
        if (departments.length === 0) {
            const response = await fetch("http://192.168.16.40:3030/api/hardware/departmentAll");
            const data = await response.json();
            setDepartments(data);
        }
    }
        loadDepartments();
    }, []); // When the page loads, fetch the department list once.And State remains as long as user dont press refresh(destroys React app)

    /*
    We want:
    Computers
    ├── departments
    ├── DataGrid uses departments
    └── ComputersDialog uses departments
    */

    return (
        <Box  // container for the whole page(return require returning one parent component only)
            sx={{
                    p: 2,
                    height: "100vh", // Make this page container exactly the height of the browser viewport.
                    boxSizing: "border-box", // means the p: 2 padding is counted inside that 100vh, instead of making the page taller than the screen.
                    display: "flex", // turns this Box into a flex container.
                    flexDirection: "column" // Arrange my children vertically from top to bottom.
                }}
        > 
            <PageTitle title="Hardware Record"/>

            <Box sx={{ flex: 1}}>
                <DataGrid //This inner Box is DataGrid container
                    rows={rows} // flex: 1 tells DataGrid Box to take all remaining height.
                    columns={columns}
                    onRowDoubleClick={handleRowDoubleClick} // MUI's DataGrid event, When a user double-clicks a row, call this function.(DataGrid will later call: handleRowDoubleClick(params);)
                    initialState={{ // When the DataGrid is first created, start with 25 rows per page.
                        pagination: {
                            paginationModel: {
                                pageSize: 25
                            }
                        }
                    }}
                />
            </Box>
            
            <ComputersDialog // always render(always part of computers.jsx page), always created but only display if open is true.
                open={dialogOpen} 
                computer={selectedComputer}
                departments={departments}
                onClose={handleDialogClose}
                onSaveSuccess={handleSaveSuccess} // function after pressing save button
            /> 
        </Box>// sends the dialogOpen and selectedComputer state and handleDialogClose function to component as prop
    ); 
}

// DataGrid needs 2 props: rows(the actual records) and columns(Instructions for how those records should be displayed).
// style Datagrid using Box instead of div, Because the MUI team wanted a more powerful styling system.
// so we use Box and sx instead of div and style.
export default Computers;
// "Other files are allowed to use this component."

/*
Full flow:

Load page
   ↓
GET computers + GET departments
   ↓
DataGrid

Double-click computer
   ↓
Dialog
   ↓
Edit fields
   ↓
Save
   ↓
PUT update API
   ↓
Database updated
   ↓
setRows() updates frontend only
   ↓
Dialog closes

HTML style:

style={{
    height: 400,
    backgroundColor: "red"
}}

MUI sx:

sx={{
    height: 400,
    bgcolor: "primary.main"
}}


style and sx expects a js object,

The outer {} means:

Use JavaScript inside JSX.

The inner {} creates a JavaScript object.
*/


/*
Now imagine this variable is on a webpage

Suppose React displays it:

function App() {

    let name = "Temmy";

    return <h1>{name}</h1>;
}

The browser shows:

Temmy

Now imagine somewhere you do:

name = "John";
Question:

Will the browser automatically change to:

John

No.

Why not?

Because React already rendered the page.

It doesn't keep watching every JavaScript variable.

React has no idea that you changed:

name = "John";

React is basically saying:

"Okay... but nobody told me I should update the page."

Think of React like a painter

Imagine a painter paints:

Temmy

on a whiteboard.

Now you change your variable:

name = "John";

Does the painting change?

No.

Someone has to tell the painter:

"Please repaint the board."

React is the painter.

So React created useState

Instead of a normal variable:

let name = "Temmy";

React says:

const [name, setName] = useState("Temmy");

Now React knows:

"This variable is special."

The important difference

Normal variable:

name = "John";

React doesn't know.

State variable:

setName("John");

React immediately knows:

The value changed!

Then React automatically:

Updates name.
Runs your component again.
Updates the browser.
Think of setName() as a phone call

Normal variable:

name = "John";

You're changing it silently.

React never hears about it.

State:

setName("John");

You're calling React:

📞

"Hey React, I changed the name."

React replies:

"Okay, I'll redraw the page."

This is why useState gives you TWO things
const [name, setName] = useState("Temmy");

Think of them separately.

First one
name

Current value.

Right now:

Temmy
Second one
setName

A function whose job is:

Change name and tell React to update the page.

Why not just change name?

You might think:

name = "John";

React says:

❌

"I don't know that happened."

Instead:

setName("John");

React says:

✅

"I know the value changed. I'll update the page."


This is called a "re-render"

A re-render does not mean:

Refresh the whole webpage.

It means:

React runs the component again with the updated state and updates only the parts of the page that changed.

This is one of React's biggest advantages.

Now you can understand why useState gives two things.
const [name, setName] = useState("Temmy");

Think of them as having different jobs.

name
│
└── Read the current value

setName
│
└── Change the value AND tell React to re-render

Notice something:

We read from name.
We write using setName().

We never do:

name = "John";

because React wouldn't know it needs to repaint.


const [state, setState] = useState(initialValue);

state: The current value of the state variable.
setState: The updater function called to change the value.
initialValue: The data value the state starts with during the first render.
*/


/*
wait if state changed then it ill call the component again to rerender the component with new rows value right? 
but will calling component/function again causes rows to reset?


This is the question that most people ask when learning React.

The answer is:

No, React preserves state between renders.

Let's see why.

Imagine this component
function Computers() {

    const [rows, setRows] = useState([]);

    return <DataGrid rows={rows} columns={columns} />;
}

The first time React runs Computers():

Computers()

↓

useState([])

↓

rows = []

↓

Render page

Everything is fine.

Now suppose later you do:

setRows([
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]);

React says:

"The state changed. I'll render again."

This is the confusing part

You might think React literally does this:

Computers();

which means

const [rows, setRows] = useState([]);

would execute again.

And you ask:

"Wouldn't rows become [] again?"

That would indeed be terrible!

Here's the magic

Although React calls the component again, it does not recreate the state.

Think of useState like a locker.

React

Locker
┌─────────────────────────────┐
│ rows                        │
│                             │
│ [                           │
│   {                         │
│     id:1                    │
│   }                         │
│ ]                           │
└─────────────────────────────┘

Your component does not own the state.

React owns the state.

Your component simply asks React:

"Can I have my rows state?"

React replies:

"Sure, here's the latest value."

Think of useState like this

You write:

const [rows, setRows] = useState([]);

But conceptually, React is doing something like:

const rows = React.getState();

The first render:

React doesn't have any state yet

↓

Uses []

↓

Stores it

Second render:

React already has:

[
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]

So when it reaches

useState([]);

it ignores the [].

Instead it says:

"I already have a value."

and gives you:

rows =
[
    {
        id:1,
        computer_name:"IT-PC-001"
    }
]
The initial value is only used once

This is very important.

useState([])

does not mean:

Every render, set rows to [].

It means:

The first time this component is created, if there is no existing state, start with [].

After that, React remembers the value.

Think of it like opening a bank account

First day:

Open account

↓

Initial balance = $100

Second day:

Your balance is now:

$350

Do you reopen the account every day with $100?

No.

The initial balance was only used when the account was created.

useState works the same way.

The [] is the initial value, not the value used on every render.

This is why setRows() works

Suppose:

setRows(data);

React stores:

rows = data;

Later React renders again.

Your code still says:

const [rows, setRows] = useState([]);

But React thinks:

"I already know the current value."

So it returns:

rows = data;

instead of

rows = [];
This is one of the biggest mental shifts in React

Your component does not store state.

Your component is just a function.

React stores the state.

Your component simply asks React:

const [rows, setRows] = useState([]);

which is conceptually like saying:

"React, give me my current rows state."

React either:

uses the initial value ([]) the very first time, or
returns the latest saved value on every later render.



this is only when the rows value changed right when called with setRows right? 
how about when we press refresh page?

Excellent question!

The answer is no. A browser refresh is completely different from a React re-render.

There are two situations:

Situation 1: React re-renders (state is preserved)

Suppose you're on the page.

Initially:

const [rows, setRows] = useState([]);

React stores:

rows = []

Then you do:

setRows([
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]);

React stores:

rows =
[
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]

Then React re-renders.

When it reaches:

const [rows, setRows] = useState([]);

React says:

"I already have the state."

So it returns:

rows =
[
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]

Notice:

The [] is ignored because this isn't the first time the component exists.

Situation 2: You press F5 / Refresh

This is completely different.

When you press refresh:

Browser refreshes
        ↓
Old React application is destroyed ❌
        ↓
Everything in memory is gone
        ↓
A brand new React application starts

Now React has no memory.

So when it reaches:

const [rows, setRows] = useState([]);

React thinks:

"This is the first time I've ever seen this component."

So it uses:

[]

again.

Think of it like this
Re-render
React App
│
├── State
│     rows = [...]
│
└── Component runs again

The React app is still alive.

State is still stored.

Refresh (F5)
Old React App
❌ Destroyed

↓

New React App

↓

No state exists yet

↓

useState([])

↓

rows = []

It's a completely new application.

This is why we fetch data from the backend

Imagine your backend database contains:

Computers
---------
IT-PC-001
HR-PC-001
ACC-NB-001

When you first open the page:

React starts

↓

rows = []

↓

GET /computers

↓

Backend returns data

↓

setRows(data)

Now the DataGrid shows the computers.

If you press refresh:

React starts again

↓

rows = []

↓

GET /computers

↓

Backend returns data

↓

setRows(data)

The data appears again because it is loaded from the backend.

What if we didn't have a backend?

Suppose you did:

const [rows, setRows] = useState([
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]);

Then you changed it to:

setRows([]);

Now the table is empty.

If you press refresh,

React starts over and uses the initial value again:

useState([
    {
        id: 1,
        computer_name: "IT-PC-001"
    }
]);

So the computer comes back.

Summary

There are two different events:

React re-render
✅ Same React application.
✅ State is preserved.
✅ React remembers rows.
Browser refresh (F5)
❌ Old React application is destroyed.
❌ State is lost.
✅ React starts from scratch and uses the initial value in useState(...).

This distinction is extremely important. Many beginners think re-render means refresh, but they are completely different.

Re-render = React runs your component again without restarting the app.
Refresh (F5) = The browser destroys the entire React app and starts a brand new one.
*/

/*
React Hooks are inside component because: 

It's inside the component because Hooks (useState) can only be used inside React components. 
React associates that state with a specific component instance.

A more accurate explanation is:

We put useState inside the Computers component because the rows state belongs to the Computers component. 
When setRows() is called, React updates that state and re-renders the Computers component with the new rows value.



So the flow is:

Computers component starts
        ↓
React gives it its current rows state
        ↓
Component renders the DataGrid
        ↓
User does something (or API returns data)
        ↓
setRows(newData)
        ↓
React updates the stored state
        ↓
React runs Computers() again
        ↓
rows now contains the new data
        ↓
DataGrid displays the updated rows
*/


/*
In your project

Your Computers page has two jobs.

1. Store the computer list

const [rows, setRows] = useState([]);

2. Load the computer list when the page opens

useEffect(() => {
    fetchComputers();
}, []);

So you can think of them like this:

useState
↓
"What data do I have?"

useEffect
↓
"When should I do something?"
A simple analogy

Imagine a restaurant.

useState = The refrigerator (stores food).
useEffect = The chef's schedule (decides when to cook).

Or, specific to your project:

useState stores the list of computers.
useEffect decides when to ask the backend for the list of computers.

I think this is the shortest and most useful way to remember them:

useState = Stores changing data.
useEffect = Runs code at specific times.



The flow becomes:

Page opens
        ↓
Computers() renders
        ↓
React displays the page
        ↓
useEffect runs
        ↓
fetchComputers()
        ↓
Backend returns data
        ↓
setRows(data)
        ↓
React re-renders




Now the real flow is:

Page first renders
↓
rows = []
↓
Data Grid is empty briefly
↓
useEffect runs
↓
fetchComputers() gets real data
↓
setRows(data)
↓
Data Grid updates


from what i understand even if the database changed the data on the page will not change since we only call fetchComputers once right? 
so if we change database we should press refresh page to fetchComputers for new rows to show it on the page right?

YESSS

since React will only use rows data saved in the rows state.

Database
│
│  (server)
│
└──────────────┐
               │
           fetch()
               │
               ▼
React State (rows)

Since useEffect(..., []) only calls fetchComputers() once when the component first loads, 
later changes to the database will not automatically appear on the page. 
To see the latest data, you either refresh the page or call fetchComputers() again (which is what we'll do after updates and from a Refresh button).
*/