import type { ReactNode } from "react";

type TableWrapperProps = {
  children: ReactNode;
  header: string[];
};

const TableWrapper = ({ children, header }: TableWrapperProps) => {
  return (
    <div className="container-table-wrapper">
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {header.map((head, i) => (
                <th key={i}>{head}</th>
              ))}
            </tr>
          </thead>
          {children}
        </table>
      </div>
    </div>
  );
};

export default TableWrapper;
