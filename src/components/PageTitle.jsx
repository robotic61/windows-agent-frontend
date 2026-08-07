import { Typography } from "@mui/material";

function PageTitle({title}) { // same as const { title } = props;
    // using js feature called object destructing
    // eg. const { name, age } = person;
    // Since the object is passed into the component then { title } is like doing const { title } = props; right? YES
    return (
        <h1>{title}</h1> // Display the value passed into the title prop.
    );
}

export default PageTitle;


/*
//  props (short for "properties") are a built-in mechanism used to pass data 
// from a parent component down to a child component

function PageTitle(props) {
    return (
        <h1>{props.title}</h1> // Display the value passed into the title prop.
    );
}


<PageTitle title="Computer Inventory" />

↓

React creates

{
    title: "Computer Inventory"
}

↓

Calls

function PageTitle(props) {

↓

So

props

is

{
    title: "Computer Inventory"
}

↓

Therefore

props.title

is

Computer Inventory













<PageTitle
    title="Computer Inventory"
    color="blue"
    size={32}
/>

React creates

props = {
    title: "Computer Inventory",
    color: "blue",
    size: 32
};

Then you can use

props.title
props.color
props.size

inside your comp




Think of {} as meaning:

"Everything inside these braces is JavaScript."

For example:

<PageTitle
    title="Computer Inventory"
    size={32}
    color="blue"
/>

React sees:

"Computer Inventory" → string
32 → JavaScript number
"blue" → string

and creates

props = {
    title: "Computer Inventory",
    size: 32,
    color: "blue"
};



In JSX, anything written without {} is treated as text (a string). 
Anything inside {} is treated as JavaScript.
*/