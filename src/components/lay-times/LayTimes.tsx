import { useState } from "react";
import TableWrapper from "../table-wrapper/TableWrapper";
type Row = {
  id: number;
  portName: string;
  cargo: string;
  f: string;
  blCode: string;
  quantity: number;
  ldRate: number;
  term: string;
  demRate: number;
  desRateD: number;
  allowed: number;
  used: string;
  deduction: string;
  balance: string;
  laycanFrom: string;
  laycanTo: string;
};
const LayTimes = ({
  setShowPortActivity,
}: {
  setShowPortActivity: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const header: string[] = [
    "Port Name",
    "Cargo",
    "F",
    "BL Code",
    "Quantity",
    "L/D Rate",
    "Team",
    "Dem Rate",
    "Des Rate/D",
    "Allowed",
    "Used",
    "Deduction",
    "Balance",
    "Laycan From",
    "Laycan To",
  ];
  const rows: Row[] = [
    {
      id: 1,
      portName: "USA 🇺🇸",
      cargo: "Crude Oil",
      f: "FOB",
      blCode: "BL001",
      quantity: 100000,
      ldRate: 5000,
      term: "CIF",
      demRate: 15000,
      desRateD: 12000,
      allowed: 5,
      used: "05d 00:00",
      deduction: "01d 00:00",
      balance: "01d 00:00",
      laycanFrom: "2025/03/30 Sun, 00:00",
      laycanTo: "2025/04/05 Sat, 00:00",
    },
    {
      id: 2,
      portName: "Brazil 🇧🇷",
      cargo: "Soybeans",
      f: "CIF",
      blCode: "BL002",
      quantity: 80000,
      ldRate: 4000,
      term: "FOB",
      demRate: 12000,
      desRateD: 9000,
      allowed: 6,
      used: "06d 00:00",
      deduction: "00d 00:00",
      balance: "01d 00:00",
      laycanFrom: "2025/05/06 Tue, 00:00",
      laycanTo: "2025/05/12 Mon, 00:00",
    },
    {
      id: 3,
      portName: "Singapore 🇸🇬",
      cargo: "Chemicals",
      f: "FOB",
      blCode: "BL003",
      quantity: 60000,
      ldRate: 4500,
      term: "CFR",
      demRate: 10000,
      desRateD: 8000,
      allowed: 4,
      used: "04d 00:00",
      deduction: "00d 12:00",
      balance: "00d 00:00",
      laycanFrom: "2025/05/30 Fri, 02:00",
      laycanTo: "2025/06/03 Tue, 02:00",
    },
  ];

  return (
    <div className="container-lay-time">
      <div className="header-port">
        <h2 className="title-port">Lay Times</h2>
      </div>
      <TableWrapper header={header}>
        <tbody>
          {rows.map((row, i) => (
            <tr
              className={selectedRow === i ? "selected-row" : ""}
              key={row.id}
              onClick={() => {
                setShowPortActivity(true);
                setSelectedRow(i);
              }}
            >
              <td>{row.portName}</td>
              <td>{row.cargo}</td>
              <td>{row.f}</td>
              <td>{row.blCode}</td>
              <td>{row.quantity}</td>
              <td>{row.ldRate}</td>
              <td>{row.term}</td>
              <td>{row.demRate}</td>
              <td>{row.desRateD}</td>
              <td>{row.allowed}</td>
              <td>{row.used}</td>
              <td>{row.deduction}</td>
              <td>{row.balance}</td>
              <td>{row.laycanFrom}</td>
              <td>{row.laycanTo}</td>
            </tr>
          ))}
        </tbody>
      </TableWrapper>
    </div>
  );
};

export default LayTimes;
