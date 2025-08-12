import React, { useState } from "react";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import DatePicker, { DateObject } from "react-multi-date-picker";
import TableWrapper from "../table-wrapper/TableWrapper";
import type { DateObject as typeDateObject } from "react-multi-date-picker";

type PortActivityProps = {
  showPortActivity: boolean;
};

type ActivityRow = {
  id: number;
  day: string;
  activityType: string;
  from: typeDateObject;
  duration: string;
  percent: string;
  to: typeDateObject;
  remarks: string;
  deductions: string;
  isOutOfOrder: boolean;
};

const PortActivity: React.FC<PortActivityProps> = ({ showPortActivity }) => {
  const header: string[] = [
    "Day",
    "Activity Type",
    "From date & time",
    "Duration",
    "%",
    "To Date Time",
    "Remarks",
    "Deductions",
    "Actions",
  ];

  const activityOptions: string[] = [
    "Loading",
    "Unloading",
    "Waiting",
    "Berthing",
    "Unberthing",
    "Inspection",
    "Bunkering",
    "Maintenance",
  ];

  const percentOptions: string[] = ["0%", "50%", "100%"];

  const [rows, setRows] = useState<ActivityRow[]>([]);

  const convertToTimestamp = (dateObj: DateObject): number | null => {
    if (!dateObj) return null;
    return (dateObj as DateObject).toDate().getTime();
  };

  const timeStampToDaysHoursMinutes = (timeStamp: number): string => {
    const totalSeconds = Math.trunc(timeStamp / 1000);
    let days = Math.trunc(totalSeconds / (3600 * 24));
    let hours = Math.trunc((totalSeconds % (3600 * 24)) / 3600);
    let minutes = Math.trunc((totalSeconds % 3600) / 60);

    days = Number(Math.abs(days)).toString().padStart(2, "0") as any;
    hours = Number(Math.abs(hours)).toString().padStart(2, "0") as any;
    minutes = Number(Math.abs(minutes)).toString().padStart(2, "0") as any;

    return `${days}d ${hours} ${minutes}`;
  };

  const syncRows = (rowsInput: ActivityRow[]): ActivityRow[] => {
    const newRows = rowsInput.map((r) => ({
      ...r,
      from: new DateObject(r.from),
      to: new DateObject(r.to),
    }));

    for (let i = 0; i < newRows.length; i++) {
      if (i > 0) {
        newRows[i].from = new DateObject(newRows[i - 1].to);
      }
      if (i < newRows.length - 1) {
        newRows[i].to = new DateObject(newRows[i + 1].from);
      } else {
        newRows[i].to = new DateObject(newRows[i].from);
      }

      const fromTs = convertToTimestamp(newRows[i].from);
      const toTs = convertToTimestamp(newRows[i].to);
      const durationTimeStamp =
        fromTs !== null && toTs !== null ? toTs - fromTs : 0;

      newRows[i].duration = timeStampToDaysHoursMinutes(durationTimeStamp);
      newRows[i].deductions = timeStampToDaysHoursMinutes(
        (durationTimeStamp * parseFloat(newRows[i].percent)) / 100
      );
    }

    return newRows;
  };

  const checkIsOutOfOrderForIndex = (
    arr: ActivityRow[],
    index: number
  ): boolean => {
    const row = arr[index];
    const fromTs = convertToTimestamp(row.from);
    if (fromTs === null) return false;

    if (index < arr.length - 1) {
      const nextFromTs = convertToTimestamp(arr[index + 1].from);
      if (nextFromTs !== null && fromTs > nextFromTs) return true;
    }
    if (index > 0) {
      const prevFromTs = convertToTimestamp(arr[index - 1].from);
      if (prevFromTs !== null && fromTs < prevFromTs) return true;
    }
    return false;
  };

  const addNewRow = (): void => {
    const lastRow = rows[rows.length - 1];
    const newRow: ActivityRow = {
      id: Date.now(),
      day: new DateObject(new Date()).format("ddd"),
      activityType: activityOptions[0],
      from: rows.length ? new DateObject(lastRow.to) : new DateObject(),
      duration: "00d 00 00",
      percent: "100%",
      to: rows.length ? new DateObject(lastRow.to) : new DateObject(),
      remarks: "",
      deductions: "00d 00 00",
      isOutOfOrder: false,
    };
    setRows(syncRows([...rows, newRow]));
  };

  const updateFromDate = (date: typeDateObject, id: number): void => {
    const newRows = [...rows];
    const rowIndex = newRows.findIndex((row) => row.id === id);
    if (rowIndex === -1) return;

    newRows[rowIndex].from = new DateObject(date);
    newRows[rowIndex].day = new DateObject(date).format("ddd");
    newRows[rowIndex].isOutOfOrder = checkIsOutOfOrderForIndex(
      newRows,
      rowIndex
    );
    setRows(syncRows(newRows));
  };

  const cloneRow = (id: number): void => {
    let newRows = [...rows];
    const rowIndex = newRows.findIndex((row) => row.id === id);
    const beforeRowCloned = newRows.slice(0, rowIndex + 1);
    const afterRowCloned = newRows.slice(rowIndex + 1);
    const rowCloned: ActivityRow = {
      ...newRows[rowIndex],
      from: new DateObject(newRows[rowIndex].from),
      to: new DateObject(newRows[rowIndex].to),
      id: Date.now(),
      isOutOfOrder: false,
    };
    newRows = [...beforeRowCloned, rowCloned, ...afterRowCloned];
    setRows(newRows);
  };

  const deleteRow = (id: number): void => {
    const filterRows = rows.filter((row) => row.id !== id);
    setRows(syncRows(filterRows));
  };

  const reOrderRows = (id: number): void => {
    setRows((prevRows) => {
      const rowIndex = prevRows.findIndex((r) => r.id === id);
      if (rowIndex === -1) return prevRows;

      const updatedRows = [...prevRows];

      const targetIndex = updatedRows.findIndex(
        (r, i) =>
          i !== rowIndex &&
          convertToTimestamp(updatedRows[rowIndex].from)! <
            convertToTimestamp(r.from)!
      );

      let insertIndex;
      if (targetIndex === -1) {
        insertIndex = updatedRows.length - 1;
      } else {
        insertIndex = targetIndex > rowIndex ? targetIndex - 1 : targetIndex;
      }

      const [movedRow] = updatedRows.splice(rowIndex, 1);
      updatedRows.splice(insertIndex, 0, movedRow);

      const newRows = updatedRows.map((row) =>
        row.id === id ? { ...row, isOutOfOrder: false } : row
      );

      return syncRows(newRows);
    });
  };

  const confirmReorder = (id: number): void => {
    if (window.confirm("Do You Sure To ReOrder?")) {
      reOrderRows(id);
    }
  };

  return (
    <div className="container-port-activity">
      <div className="header-port">
        <h2 className="title-port">Port Activity</h2>
        <button
          className="btn-add-port"
          onClick={addNewRow}
          disabled={!showPortActivity}
        >
          <i className="pi pi-plus" />
          Add New
        </button>
      </div>
      {showPortActivity && (
        <TableWrapper header={header}>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.id}
                className={`${row.isOutOfOrder ? "row-outoforder" : ""}`}
              >
                <td>{row.day}</td>

                <td>
                  <select
                    value={row.activityType}
                    onChange={(e) => {
                      const updated = [...rows];
                      updated[i].activityType = e.target.value;
                      setRows(syncRows(updated));
                    }}
                  >
                    {activityOptions.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <DatePicker
                    value={row.from}
                    onChange={(date) =>
                      updateFromDate(date as DateObject, row.id)
                    }
                    format="YYYY/MM/DD HH:mm"
                    plugins={[<TimePicker hideSeconds />]}
                    render={(_, openCalendar) => {
                      const dateObj = new DateObject(row.from);
                      const dateStr = dateObj.format("YYYY/MM/DD");
                      const dayStr = dateObj.format("ddd");
                      const timeStr = dateObj.format("HH:mm");
                      return (
                        <div className="from-date" onClick={openCalendar}>
                          <div>{dateStr}</div>
                          <div>{`${dayStr}, ${timeStr}`}</div>
                        </div>
                      );
                    }}
                  />
                </td>
                <td>{row.duration}</td>
                <td>
                  <select
                    value={row.percent}
                    onChange={(e) => {
                      const updated = [...rows];
                      updated[i].percent = e.target.value;
                      setRows(syncRows(updated));
                    }}
                  >
                    {percentOptions.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <DatePicker
                    value={row.to}
                    format="YYYY/MM/DD HH:mm"
                    plugins={[<TimePicker />]}
                    disabled
                    render={(_, openCalendar) => {
                      const dateObj = new DateObject(row.to);
                      const dateStr = dateObj.format("YYYY/MM/DD");
                      const dayStr = dateObj.format("ddd");
                      const timeStr = dateObj.format("HH:mm");
                      return (
                        <div className="to-date" onClick={openCalendar}>
                          <div>{dateStr}</div>
                          <div>{`${dayStr}, ${timeStr}`}</div>
                        </div>
                      );
                    }}
                  />
                </td>
                <td>
                  <input
                    className="inp-remarks"
                    value={row.remarks}
                    onChange={(e) => {
                      const updated = [...rows];
                      updated[i].remarks = e.target.value;
                      setRows(syncRows(updated));
                    }}
                  />
                </td>
                <td>{row.deductions}</td>
                <td>
                  <div className="actions">
                    <i
                      className="pi pi-trash"
                      onClick={() => deleteRow(row.id)}
                    />
                    {i > 0 && (
                      <i
                        className="pi pi-copy"
                        onClick={() => cloneRow(row.id)}
                      />
                    )}
                    {row.isOutOfOrder && (
                      <i
                        className="pi pi-sort-amount-up"
                        onClick={() => confirmReorder(row.id)}
                      />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrapper>
      )}
    </div>
  );
};

export default PortActivity;
