'use client'

import { useMemo, useRef, useState, useEffect } from 'react'
import JqxGrid from 'jqwidgets-scripts/jqwidgets-react-tsx/jqxgrid'
import 'jqwidgets-scripts/jqwidgets/styles/jqx.base.css'

import MobileCards from './MobileCards'

export default function ProductGrid() {
  const gridRef = useRef(null);
  const timeoutRef = useRef(null);

  const [rows, setRows] = useState([])
  const [isMobile, setIsMobile] = useState(false)

  const source = useMemo(() => ({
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
  }), [])

  const cellsrenderer = useMemo(() => {
  return (row, column, value, defaultHtml, columnProps) => {

    const rowData = gridRef.current.getrowdata(row);
    const age = rowData?.Age;

    let color = 'black';

    if (age >= 50) {
      color = 'red';
    } 
    else if (column === 'Age') {
      color = 'green';
    }

    return `
      <span style="
        display:flex;
        align-items:center;
        width:100%;
        height:100%;
        padding:4px;
        color:${color};
      ">
        ${value}
      </span>
    `;
  }
}, []);

  const columngroups = useMemo(() => ([
    {
      text: 'User Details',
      align: 'center',
      name: 'UserDetails'
    }
  ]), [])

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
      columngroup: 'UserDetails',
      datafield: 'UserName',
      width: 250,
      cellsrenderer
    },
    {
      text: 'Email',
      columngroup: 'UserDetails',
      datafield: 'Email',
      validation: emailValidation,
      width: 250,
      cellsrenderer
    },
    {
      text: 'Contact',
      columngroup: 'UserDetails',
      datafield: 'Contact',
      validation: contactValidation,
      width: 250,
      cellsrenderer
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
      width: 200,
      cellsrenderer

    },
  ]), [cellsrenderer])

  const dataAdapter = useMemo(() => {
    return new jqx.dataAdapter(source)
  }, [source])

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




  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);


  useEffect(() => {
    const interval = setInterval(() => {
      if (gridRef.current) {
        setRows(gridRef.current.getrows());
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);


  return (
    // <div style={{ width: '100%' }}>

    //   <div style={{ marginBottom: '10px' }}>
    //     <button onClick={handleAddRow}>
    //       ➕ Add Row
    //     </button>
    //   </div>
    //   <JqxGrid
    //     ref={gridRef}
    //     width="100%"
    //     source={dataAdapter}
    //     columns={columns}
    //     // columngroups={columngroups}
    //     pageable={true}
    //     sortable={true}
    //     altrows={true}
    //     editable={true}
    //     autoheight={true}
    //     enabletooltips={true}
    //     selectionmode="multiplecellsadvanced"
    //     theme="material-purple"

    //     onCellvaluechanged={handleCellValueChanged}

    //   />
    // </div>


    <div style={{ width: '100%' }}>
      {!isMobile ? (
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
      ) : (
        // <CardsView />
        <MobileCards rows={rows} />
      )}
    </div>
  )
}