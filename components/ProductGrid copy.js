'use client'

import { useMemo , useRef } from 'react'
import JqxGrid from 'jqwidgets-scripts/jqwidgets-react-tsx/jqxgrid'
import 'jqwidgets-scripts/jqwidgets/styles/jqx.base.css'

export default function ProductGrid() {
  const gridRef = useRef(null);
  const timeoutRef = useRef(null);

  const source = useMemo(() => ({
    // datatype: 'xml',
    datatype: 'json',
    url: '/api/product',
    datafields: [
      { name: 'id', type: 'number' }, 
      { name: 'UserName', type: 'string' },
      { name: 'Email', type: 'string' },
      { name: 'Contact', type: 'string' },
      { name: 'DOB', type: 'date' },
      { name: 'Age', type: 'number' },
      { name: 'Location', type: 'string' },
    ],
    // id: 'ProductID',
    // record: 'Product',
    // root: 'Products',
    // url: '/products.xml'
  }), [])

  const cellsrenderer = useMemo(() => {
    return (row, column, value, defaultHtml, columnProps) => {
      const color = value >= 50 ? '#ff0000' : '#008000'

      return `
        <span style="
          display: flex;
          align-items: center;
          width: 100%;
          height: 100%;
          text-align: left;
          padding: 4px;
          margin:4px;
          float:${columnProps.cellsalign};
          color:${color};
        ">
          ${value}
        </span>
      `
    }
  }, [])

  const columngroups = useMemo(() => ([
    {
      text: 'Product Details',
      align: 'center',
      name: 'ProductDetails'
    }
  ]), [])

  // const emailValidation = (value) => {
  //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //   return emailRegex.test(value);
  // };

  // const contactValidation = (value) => {
  //   const contactRegex = /^\d{10}$/;
  //   return contactRegex.test(value);
  // };

  const emailValidation = (cell, value) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!regex.test(value)) {
    return { result: false, message: "Enter valid email" };
  }

  return true;
};

const contactValidation = (cell, value) => {
  const regex = /^[0-9]{10}$/;

  if (!regex.test(value)) {
    return { result: false, message: "Enter 10 digit number" };
  }

  return true;
};


  const columns = useMemo(() => ([
    {
      text: 'ID',
      datafield: 'id',
      width: 80,
      editable: false 
    },
    {
      text: 'User Name',
      columngroup: 'ProductDetails',
      datafield: 'UserName',
      width: 250
    },
    {
      text: 'Email',
      columngroup: 'ProductDetails',
      datafield: 'Email',
       validation: emailValidation, 
      width: 250

    //   align: 'right',
      // cellsalign: 'right'
    },
    {
      text: 'Contact',
      columngroup: 'ProductDetails',
      datafield: 'Contact',
      validation: contactValidation ,
    //   align: 'right',
      // cellsalign: 'right',
      // cellsformat: 'c2'
    },
    {
  text: 'Date of Birth',
  datafield: 'DOB',
  width: 180,
  cellsformat: 'yyyy-MM-dd',
  columntype: 'datetimeinput'   
},
    {
      text: 'Age',
      datafield: 'Age',
      width: 120,
      cellsrenderer
    },
    {
      text: 'Location',
      datafield: 'Location',
      width: 200
    },
    // {
    //   text: 'Discontinued',
    //   datafield: 'Discontinued',
    //   columntype: 'checkbox',
    //   align: 'center'
    // }
  ]), [cellsrenderer])

  const dataAdapter = useMemo(() => {
    return new jqx.dataAdapter(source)
  }, [source])



    // =========================
  // AUTO SAVE (debounced)
  // =========================
  // const handleCellValueChanged = (event) => {
  //   clearTimeout(timeoutRef.current);

  //   timeoutRef.current = setTimeout(async () => {
  //     const rowIndex = event.args.rowindex;
  //     const rowData = gridRef.current.getrowdata(rowIndex);

  //     try {
  //       await fetch('/api/product', {
  //         method: 'PUT',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify(rowData)
  //       });

  //       console.log('Saved:', rowData);
  //     } catch (err) {
  //       console.error('Save failed:', err);
  //     }
  //   }, 500);
  // };


//   const handleCellValueChanged = (event) => {
//   console.log("EVENT FIRED", event); // 👈 check this

//   clearTimeout(timeoutRef.current);

//   timeoutRef.current = setTimeout(async () => {
//     const rowIndex = event.args.rowindex;
//     const rowData = gridRef.current.getrowdata(rowIndex);

//     console.log("Sending to API:", rowData); // 👈 check this

//     try {
//       const res = await fetch('/api/product', {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(rowData)
//       });

//       console.log("Response:", await res.json());
//     } catch (err) {
//       console.error('Save failed:', err);
//     }
//   }, 500);
// };


const handleCellValueChanged = (event) => {
  clearTimeout(timeoutRef.current);

  timeoutRef.current = setTimeout(async () => {
    const rowIndex = event.args.rowindex;
    const rowData = gridRef.current.getrowdata(rowIndex);

    console.log("Sending:", rowData);

    const isNew = rowData.isNew;

    try {
      const res = await fetch('/api/product', {
        method: isNew ? 'POST' : 'PUT',   // 🔥 KEY FIX
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rowData)
      });

      const result = await res.json();

      console.log("Saved:", result);

      // ✅ remove flag after first save
      if (isNew) {
        gridRef.current.setcellvalue(rowIndex, 'isNew', false);
      }

    } catch (err) {
      console.error('Save failed:', err);
    }
  }, 500);
};


const handleAddRow = () => {
  const rows = gridRef.current.getrows();

  const maxId = rows.reduce((max, item) => {
    return item.id > max ? item.id : max;
  }, 0);

  const newRow = {
    id: maxId + 1,
    UserName: "",
    Email: "",
    Contact: "",
    DOB: null,
    Age: 0,
    Location: "",
    isNew: true   // ✅ IMPORTANT FLAG
  };

  gridRef.current.addrow(null, newRow, 'first');
};

  return (
    <div style={{ width: '100%' }}>

          <div style={{ marginBottom: '10px' }}>
      <button onClick={handleAddRow}>
        ➕ Add Row
      </button>
    </div>
      <JqxGrid
        ref={gridRef}
        width="100%"
        source={dataAdapter}
        columns={columns}
        // columngroups={columngroups}
        pageable={true}
        sortable={true}
        altrows={true}
        editable={true}
        autoheight={true}
        enabletooltips={true}
        selectionmode="multiplecellsadvanced"
        theme="material-purple"

       onCellvaluechanged={handleCellValueChanged}
 
      />
    </div>
  )
}