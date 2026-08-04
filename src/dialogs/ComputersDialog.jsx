// When the user double-clicks a computer,
// a popup opens showing the full computer information.
import {Dialog, DialogTitle, DialogContent} from "@mui/material";

function ComputersDialog({open, computer, onClose}) {
    return (
        // Dialog creates the popup window(open prop decides whether the popup is visible)
        // open = false → hidden, open = true  → visible
        // DialogTitle creates the heading area at the top of the popup.
        // DialogContent contains the main information inside the popup.

        // onClose is a reference to the function from computers component.
        // so we are using the same function from computers component.
        // When MUI detects that the user is trying to close the dialog, call the function stored in the onClose prop.
        <Dialog 
            open={open}
            onClose={onClose}
        > 
            <DialogTitle>
                Computer Details
            </DialogTitle>

            <DialogContent>
                Selected: {computer?.computer_name}
            </DialogContent>
        </Dialog>
    );
}

export default ComputersDialog;

/*
User double-clicks row
        ↓
handleRowDoubleClick()
        ↓
setSelectedComputer(...)
setDialogOpen(true)
        ↓
React notices state changed
        ↓
React calls Computers() again
        ↓
React gives Computers the latest state
        ↓
New JSX is produced
        ↓
React compares old JSX vs new JSX
        ↓
Only the changed parts of the page are updated



Simple distinction

Developer changes the code:

Change computers.jsx and save
→ Vite reloads the new code

User interacts with the open website:

Click button, double-click row, receive API data
→ React needs state setters to know when UI data changed

Situation 2: The app is already running

You are no longer editing source code. You are using the website in the browser.

For example, the page is showing:

Computer Inventory

Then you click a button that runs:

function changeTitle() {
  title = "My Computers";
}

Here, a normal variable changed while the website was running.

React does not know it should redraw the page, so the visible title stays the same.

To notify React, it must be state:

const [title, setTitle] = useState("Computer Inventory");

function changeTitle() {
  setTitle("My Computers");
}

Now clicking the button calls setTitle(), so React re-renders and shows the new title.


It will run the function inside the computers component right? 
so the state changes so computers component rerenders 
and now open is false so the computersdialog will not pop up?
YESSSSSSSS

Complete flow:

dialogOpen = true
        │
        ▼
Computers renders
        │
        ▼
<ComputersDialog open={true}>
        │
        ▼
<Dialog open={true}>
        │
        ▼
Popup is visible
        │
User clicks outside
        │
        ▼
MUI calls onClose()
        │
        ▼
handleDialogClose()
        │
        ▼
setDialogOpen(false)
        │
        ▼
React re-renders Computers
        │
        ▼
<ComputersDialog open={false}>
        │
        ▼
<Dialog open={false}>
        │
        ▼
Popup disappears



This is called one-way data flow:

Parent state
      │
      ▼
   Child props
      │
      ▼
Child requests change (callback)
      │
      ▼
Parent updates state
      │
      ▼
New props flow down again




It is still the same webpage. ComputersDialog is a child component shown as a popup on top of the Computers page.

When the dialog is open, MUI’s <Dialog> component is active and listening for close actions such as:

clicking the dark background outside the popup
pressing Escape

So yes: while the popup is visible, the MUI Dialog detects the close interaction and triggers onClose.
*/