// When the user double-clicks a computer,
// a popup opens showing the full computer information.
import {Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, Typography, FormControl, InputLabel, Select, MenuItem} from "@mui/material";
import { useEffect, useState } from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
// const disabledTextFieldSx = {
//     "& .MuiInputBase-input.Mui-disabled": { // Style disabled input text black
//         WebkitTextFillColor: "black",
//     },
//     "& .MuiInputLabel-root.Mui-disabled": { //  Style disabled label black
//         color: "black",
//     },
// };

/*
onClose
    → tells Computers.jsx to close the dialog

onSaveSuccess
    → tells Computers.jsx that the computer was successfully updated
*/
function ComputersDialog({open, computer, departments, onClose, onSaveSuccess}) {

    const [formData, setFormData] = useState({}); // A copy of the selected computer that the user is allowed to modify before pressing Save.
    // initially empty object.
    /*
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

    // React will watch for computer changes
    // and on first render(cuz the computersDialog component is run in the computers page but it will only pop up when open is true right)
    // cuz the computersDialog component is run in the computers page but it will only pop up when open is true,
    // so on first render it will only setFormData once with no computer data, since no computer row is selected yet.
    // so we need to also watch for computer changes.
    useEffect(() => { // React, whenever computer changes, run this effect again.(changes when clicking different rows)
        if (computer) {
            setFormData({...computer}) // We don't use setFormData(computer) because formData and computer would reference the same object.
            // This create a new object with the same properties, so they no longer share the same object.
            // When we call setFormData, React updates the formData state and re-renders the ComputersDialog component.
        }
    }, [computer]); // Run this effect after the first render, and run it again whenever the computer value changes.
    // we save computer data from the computer page to the dialogs state to use the copy instead of the original 
    // when clicked on different rows we changes the state of the old computer to state of newly clicked computer row. 

    // useEffect that fetches departments only when the dialog opens and the list is still empty
    // useEffect(() => {
    //     async function loadDepartments() {
    //         if (open && departments.length === 0) { // runs the function whenever open = true AND departments.length === 0
    //             // so we only fetch departments data when we open the dialog AND if the departments is empty
    //             // so we only fetch the departments ONCE.
    //             const response = await fetch(
    //                 "http://192.168.16.40:3030/api/hardware/departmentAll"
    //             );

    //             // if (!response.ok) {
    //             //     console.error("Failed to load departments");
    //             //     return;
    //             // }

    //             const responseData = await response.json();
    //             // Convert the JSON into a JavaScript array and wait until that's finished.

    //             // console.log(responseData);

    //             setDepartments(responseData); // React stores that array in state.

    //             /*
    //             Now departments contains:

    //             [
    //                 { id: 52, code: "BD", name: "BD." },
    //                 { id: 18, code: "IT", name: "123130" },
    //                 ...
    //             ]

    //             */
    //         }
    //     }

    //     loadDepartments();
    // }, [open, departments.length]); // run this effect once after the first render and whenever one of these values changes.
    // // we only care about: Is the array empty? dont watch departments, cuz setDepartments(responseData) creates new object reference.

    /*
    First open
    ↓
    Fetch

    Second open
    ↓
    Already have departments
    ↓
    No fetch

    Third open
    ↓
    Already have departments
    ↓
    No fetch
    */
   async function handleSave() { // function to handle the save button
        const updateData = { // take only the editable fields
            dept: formData.dept,
            spec_remark: formData.spec_remark,
            status: formData.status,
            status_remark: formData.status_remark,
            location: formData.location,
            asset: formData.asset,
            purchase_date: formData.purchase_date
                ? dayjs(formData.purchase_date).format("YYYY-MM-DD")
                : null, 
                /*
                We only changed the date format when selecting date in DatePicker, we should change format if we didnt pick date as well.
                Your database columns are DATE, but the frontend is currently sending ISO datetime strings like:
                2026-08-08T17:00:00.000Z

                MariaDB DATE expects:

                2026-08-08
                */
            warranty_date: formData.warranty_date
                ? dayjs(formData.warranty_date).format("YYYY-MM-DD")
                : null,
            remark: formData.remark,
            remark2: formData.remark2
        };

        const response = await fetch(
             `http://192.168.16.40:3070/computers/${formData.serial_no}`, // puts the selected computer’s serial number into the URL.
            //`http://localhost:3070/computers/${formData.serial_no}`,
            {
                method: "PUT", // tells the backend this is an update request.
                headers: {
                    "Content-Type":  "application/json" // tells Express the request body is JSON.
                },
                body: JSON.stringify(updateData) // converts the JavaScript object into JSON before sending it.
                // sends only editable fields data.
            }
        );

        const data = await response.json();
        /*
        Backend sends something like:

        res.status(200).json({
            message: "Computer updated successfully"
        });

        That travels back to the frontend as JSON.

        response represents the whole HTTP response, including things like:

        status: 200
        ok: true
        body: JSON data

        Then:

        await response.json()

        reads and parses the JSON body.

        So data becomes:

        {
            message: "Computer updated successfully"
        }
        */

        if (response.ok) { // HTTP 200 → response.ok = true, HTTP 404 → response.ok = false, HTTP 500 → response.ok = false
            console.log(data.message);

            onSaveSuccess(formData); // passes the edited formData back to Computers.jsx
            // to update the row for the datagrid for rerendering(so we don't have to fetch whole rows again)
            onClose(); // if response.ok then we close the dialog, onClose was passed from Computers.jsx into the dialog.
        } else {
            console.error(data.message);
            /*
            Because if the backend returns something like 404 or 500, response.ok will be false. 
            In that case, we should not update the DataGrid and not close the dialog.

            Success
            → update frontend row
            → close dialog

            Failure
            → keep dialog open
            → log the error
            */
        }
        /*
        Save succeeds
            ↓
        onSaveSuccess(formData)
            ↓
        handleSaveSuccess(updatedComputer)
            ↓
        setRows(updatedRows)
            ↓
        DataGrid updates immediately
            ↓
        onClose()
            ↓
        Dialog closes


        Full flow:

        Edit field
        ↓
        formData changes
        ↓
        Click Save
        ↓
        handleSave()
        ↓
        PUT /computers/:serialNo
        ↓
        Database updates
        ↓
        response.ok = true
        ↓
        onSaveSuccess(formData)
        ↓
        Computers.jsx → setRows(updatedRows)
        ↓
        DataGrid updates
        ↓
        onClose()
        */
   }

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
            fullWidth
            maxWidth="lg" //fullWidth extends up to this maxWidth lg = 1200px(MUI predefined size)
        > 
            <DialogTitle>
                Computer Details
            </DialogTitle>
        
            <DialogContent> 

                <LocalizationProvider dateAdapter={AdapterDayjs}
                // LocalizationProvider provides the date system (date adapter and configuration)
                // that all DatePicker components inside it will use.
                >
                
                <Typography
                        // Typography is MUI's component for displaying text consistently.
                        variant="subtitle1"
                        sx={{
                            color: "primary.main",
                            mb: 2 // margin bottom 2
                        }}
                >
                    Information & Spec
                </Typography>

                <Grid container spacing={2}> 
                    <Grid size={4}>
                        <TextField  // Container = manages layout of grid items, Items(grid items) = the actual content (like TextFields).
                            // Grid let us arrange elements in row(MUI divides each row into 12 columns.)
                            // Grid have size of 12 columns so divided by the width of Dialog into 12 equal columns.
                            // The Grid container arranges only its Grid item and all children(spacing={2} leaves space between every Grid container children).
                            // Grid items specify how many of the 12 columns they want to occupy.
                            // Grid container actually arrange everything inside it
                            label="Computer Name"
                            value={formData.computer_name ?? ""} //  If the value on the left is null or undefined, use the value on the right.
                            fullWidth
                            disabled
                            sx={{ 
                                //...disabledTextFieldSx, // "Take all the fields (properties) inside disabledTextFieldSx and copy them into this object."
                                mt: 1 }} // margin-top: 8px, create space at the top of the TextField
                            slotProps={{ // style the internal components
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={4}>
                        <FormControl 
                            fullWidth // dropdown is built from multiple components, The outermost component is: FormControl
                            sx={{
                                mt: 1,
                                "& .MuiInputLabel-root": {
                                    color: "black"
                                },
                                "& .MuiOutlinedInput-notchedOutline": {
                                    borderColor: "#616161"
                                }
                            }}
                        >
                            <InputLabel 
                                id="department-label"
                                shrink={true}
                            >
                                Department
                            </InputLabel>

                            <Select // container for options
                            /*
                            remember the selected value (value)
                            react when the user chooses something (onChange)
                            display the selected option

                            Department
                            ┌─────────────────┐
                            │ ▼ IT            │  ← Select
                            └─────────────────┘
                                │
                                ▼
                            IT               ← MenuItem
                            HR               ← MenuItem
                            BD               ← MenuItem
                            */
                                labelId="department-label"
                                label="Department"
                                notched
                                value={formData.dept ?? ""} // Which option should I show as selected
                                // Reacts looks through all the MenuItem and see the matching value and 
                                // displays the content of MenuItem = {department.code}
                                // each department: { id: 52, code: "BD" }


                                /*
                                    Select needs something like this for options: 
                                    <Select>
                                    [
                                        <MenuItem ...>IT</MenuItem>
                                        <MenuItem ...>HR</MenuItem>
                                        <MenuItem ...>BD</MenuItem>
                                    ]
                                    </Select>

                                */
                               onChange={(event) => {
                                    setFormData({
                                        ...formData,
                                        dept: event.target.value // value of the selected MenuItem.
                                    });
                               }}

                               /*
                                Complete Departments flow: 
                                Dialog opens
                                        │
                                        ▼
                                departments is empty
                                        │
                                        ▼
                                Fetch API
                                        │
                                        ▼
                                [
                                    { id:43, code:"CE" },
                                    { id:18, code:"IT" },
                                    ...
                                ]
                                        │
                                        ▼
                                setDepartments(...)
                                        │
                                        ▼
                                React re-renders
                                        │
                                        ▼
                                departments.map(...)
                                        │
                                        ▼
                                [
                                    <MenuItem value={43}>CE</MenuItem>,
                                    <MenuItem value={18}>IT</MenuItem>,
                                    ...
                                ]
                                        │
                                        ▼
                                <Select>
                                        │
                                        ▼
                                Dropdown shown
                                        │
                                        ▼
                                User selects CE
                                        │
                                        ▼
                                event.target.value = 43
                                        │
                                        ▼
                                setFormData(...)
                                        │
                                        ▼
                                formData.dept = 43
                                        │
                                        ▼
                                Select displays "CE"

                                */
                            >  
                        
                                {departments.map((department) => ( //  do something with each item in the array(department) and creates a new array.
                                    <MenuItem
                                        key={department.id}   // React list tracking
                                        value={department.id} // what gets saved
                                        // {department.code} is the display text(the selected option) AND what the user sees for each option.
                                    >
                                        {department.code}
                                    </MenuItem>
                                ))}

                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid size={4}>
                        <TextField
                        // first row done since 12 columns is fully filled
                        // or if the next item size is more than the remaining row space
                        // Grid container move that item to the next row
                            label="Computer Type"
                            value={formData.com_type ?? ""}
                            fullWidth
                            disabled
                            sx={{ mt: 1 }}
                            slotProps={{
                            inputLabel: {
                                shrink: true
                            }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                        // different rows can use different column sizes
                            label="Brand"
                            value={formData.brand ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            // second row filled with 12 columns and done
                            label="Model"
                            value={formData.model ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            label="Main Board"
                            value={formData.main_board ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            label="Product Name"
                            value={formData.product_name ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="Serial Number"
                            value={formData.serial_no ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="Spec Remark"
                            value={formData.spec_remark ?? ""}
                            fullWidth
                            multiline // multiline allows the TextField to display multiple lines of text instead of a single line(wraps to next row)
                            // minRows={2}
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    spec_remark: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                </Grid>
                
                
                <Typography
                    variant="subtitle1"
                    sx={{
                        color: "primary.main",
                        mt: 2,
                        mb: 2
                    }}
                    // we seperate the grid containers for each section
                >
                    OS & MS Office
                </Typography>
                    
                <Grid container spacing={2}>
                    <Grid size={4}>
                        <TextField
                            label="Operating System"
                            value={formData.os ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={4}>
                        <TextField
                            label="OS Type"
                            value={formData.os_type ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={4}>
                        <TextField
                            label="Architecture"
                            value={formData.architecture ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="OS Remark"
                            value={formData.os_remark ?? ""}
                            fullWidth
                            multiline
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                   <Grid size={4}>
                        <TextField
                            label="Office Software"
                            value={formData.office_software ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={4}>
                        <TextField
                            label="Software Type"
                            value={formData.sw_type ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={4}>
                        <TextField
                            label="Office Email"
                            value={formData.office_email ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="Software Remark"
                            value={formData.sw_remark ?? ""}
                            fullWidth
                            multiline
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                </Grid>

                <Typography
                    variant="subtitle1"
                    sx={{
                        color: "primary.main",
                        mt: 2,
                        mb: 2
                    }}
                >
                    Other Information
                </Typography>

                <Grid container spacing={2}>

                    <Grid size={4}>
                        <TextField
                            label="Status"
                            value={formData.status ?? ""}
                            fullWidth
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    status: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={8}>
                        <TextField
                            label="Status Remark"
                            value={formData.status_remark ?? ""}
                            fullWidth
                            multiline
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    status_remark: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            label="Location"
                            value={formData.location ?? ""}
                            fullWidth
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    location: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            label="Asset"
                            value={formData.asset ?? ""}
                            fullWidth
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    asset: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <DatePicker // A DatePicker is a component that contains a TextField for displaying/editing the date and a calendar popup for selecting the date.
                            label="Purchase Date"
                            format="DD/MM/YYYY" // format the component shows on UI
                            value={
                                formData.purchase_date   // condition ? expressionIfTruthy : expressionIfFalsy;
                                    ? dayjs(formData.purchase_date) // If purchase_date exists, convert the ISO string into a Day.js object
                                    // since DatePicker wants Day.js object(it dont understand plain string)
                                    : null // use dayjs type for DatePicker to display
                            }
                            onChange={(value) => { // value contains the selected date on the calender(Day.js object)
                                setFormData({
                                    ...formData,
                                    purchase_date: value ? value.format("YYYY-MM-DD") : null // convert day.js object into a string using format we specify. (format to store in backend and database)(This format is Directly accepted by MariaDB/MySQL DATE columns)
                                }) // store as string in formData for backend(backend receives string => store that string into database and database store it as DATE type)
                            }}
                            slotProps={{
                                textField: {
                                    fullWidth: true,
                                    sx: {
                                        "& .MuiInputLabel-root": {
                                            color: "black"
                                        },
                                        "& .MuiPickersOutlinedInput-notchedOutline": {
                                            borderColor: "#616161"
                                        }
                                    },
                                    slotProps: {
                                        inputLabel: {
                                            shrink: true
                                        }
                                    }
                                }
                            }}
                            /*
                            Backend
                                │
                                ▼
                            "2029-01-14T17:00:00.000Z"
                                │
                                ▼
                            dayjs(...)
                                │
                                ▼
                            Day.js object
                                │
                                ▼
                            DatePicker
                                │
                                ▼
                            01/15/2029


                            DatePicker(user selects a date)
                                    │
                                    ▼
                            Day.js object(value = dayjs object)
                                    │
                                    ▼
                            .format("YYYY-MM-DD")
                                    │
                                    ▼
                            String
                            "2025-01-02"
                                    │
                                    ▼
                            JSON
                                    │
                                    ▼
                            Express
                                    │
                                    ▼
                            MySQL (MySQL understands the standard date string "YYYY-MM-DD" for a DATE column) (So although the database stores a DATE, your backend sends a string like: 2025-01-02)
                                    │
                                    ▼
                            DATE column


                            User selects a date
                                    ↓
                            DatePicker
                                    ↓
                            Day.js object
                                    ↓
                            value.format("YYYY-MM-DD")
                                    ↓
                            String
                                    ↓
                            "2025-01-02"
                                    ↓
                            Save into formData



                            DatePicker
                            │
                            ├── TextField (shows the selected date)
                            │
                            └── Calendar Popup (lets the user pick a date)
                            */

                            
                        />
                    </Grid>

                    <Grid size={6}>
                        <DatePicker
                            label="Warranty Date"
                            format="DD/MM/YYYY"
                            value={
                                formData.warranty_date
                                    ? dayjs(formData.warranty_date)
                                    : null
                            }
                            onChange={(value) => {
                                setFormData({
                                    ...formData,
                                    warranty_date: value
                                        ? value.format("YYYY-MM-DD")
                                        : null
                                });
                            }}
                            slotProps={{
                            textField: {
                                fullWidth: true,
                                sx: {
                                    "& .MuiInputLabel-root": {
                                        color: "black"
                                    },
                                    "& .MuiPickersOutlinedInput-notchedOutline": {
                                        borderColor: "#616161"
                                    }
                                },
                                slotProps: {
                                    inputLabel: {
                                        shrink: true
                                    }
                                }
                            }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="Remark"
                            value={formData.remark ?? ""}
                            fullWidth
                            multiline
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    remark: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="Remark 2"
                            value={formData.remark2 ?? ""}
                            fullWidth
                            multiline
                            sx={{
                            "& .MuiInputLabel-root": {
                                color: "black"
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#616161"
                            }
                            }}
                            onChange={(event) => {
                                setFormData({
                                    ...formData,
                                    remark2: event.target.value
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                </Grid>

                <Typography
                    variant="subtitle1"
                    sx={{
                        color: "primary.main",
                        mt: 2,
                        mb: 2
                    }}
                >
                    System Information
                </Typography>

                <Grid container spacing={2}>

                    <Grid size={6}>
                        <TextField
                            label="Updated Time"
                            value={
                                formData.updated_time
                                    ? dayjs(formData.updated_time).format("YYYY-MM-DD HH:mm:ss")
                                    : ""
                            }
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            label="Last Online"
                            value={
                                formData.last_online
                                    ? dayjs(formData.last_online).format("YYYY-MM-DD HH:mm:ss")
                                    : ""
                            }
                            fullWidth
                            disabled
                            format='DD/MM/YYYY HH:mm:ss'
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            label="Total RAM Slots"
                            value={formData.total_ram_slots ?? ""}
                            fullWidth
                            disabled
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />
                    </Grid>


                </Grid>


                </LocalizationProvider>

            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="error" variant="outlined">
                    CLOSE
                </Button>

                <Button onClick={handleSave} color="success" variant="outlined">
                    SAVE
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ComputersDialog;

/*
Current flow:

Double-click a row
        ↓
Dialog opens with current database values
        ↓
User edits only the allowed fields
        ↓
User clicks the confirm/save button
        ↓
Frontend sends a POST request to your backend
        ↓
Backend updates the computer
        ↓
Dialog closes and the DataGrid fetches the latest data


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



/*
Change to disabled
and set disbaled textfield color to something readable
to distinguish disabled and editable fields.

maybe very light grey background

or just use disabled and just change the input and label to black.


                            label="Department"
                            value={formData.dept ?? ""} // You are responsible for controlling this TextField.
                            // When the user changes the value, here's how to update my state.
                            fullWidth
                            sx={{
                                mt: 1,
                                "& .MuiInputLabel-root": {
                                    color: "black"
                                },
                                "& .MuiOutlinedInput-notchedOutline": {
                                    borderColor: "#616161"
                                }
                            }}
                            // TextField needs code that updates formData.dept whenever the user types(need onChange and cannot type due to controlled output by value prop)
                            // onChange = When the value inside this field changes, run this function.
                            onChange={(event) => {
                                setFormData({
                                    ...formData, // copies all properties into new object
                                    dept: event.target.value // This gives the latest text currently inside the field.
                                    // replaces only the dept property
                                    // Because dept appears after ...formData, the newer dept value overrides the copied old value.
                                });
                            }}
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                            /*
                            User types
                                ↓
                            onChange runs
                                ↓
                            setFormData(...)
                                ↓
                            formData.dept becomes "IT Support"
                                ↓
                            React re-renders
                                ↓
                            value={formData.dept}
                                ↓
                            TextField now displays "IT Support"
                            */
