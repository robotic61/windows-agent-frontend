    async function fetchComputers() {
        // to send and receive data asynchronously over the network by making HTTP requests
        const response = await fetch("http://192.168.16.40:3070/computers"); // default is GET.
        // response returns HTTP response object, containing things like status, headers and body
        // reads the JSON response body and converts it into JavaScript data (JavaScript array of objects).
        const data = await response.json();

        console.log(data);

        //setRows(data); 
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

    fetchComputers();