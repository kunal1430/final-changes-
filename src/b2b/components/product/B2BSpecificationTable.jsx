const specifications = [
  {
    name: "Connector Type",
    value: "Wire To Board",
  },
  {
    name: "Mounting Type",
    value: "Through Hole",
  },
  {
    name: "Current Rating",
    value: "5A",
  },
  {
    name: "Voltage Rating",
    value: "250V",
  },
  {
    name: "Housing Material",
    value: "Nylon",
  },
  {
    name: "Contact Material",
    value: "Copper Alloy",
  },
  {
    name: "Pitch",
    value: "2.54 mm",
  },
  {
    name: "Temperature Range",
    value: "-40°C to +105°C",
  },
];

function B2BSpecificationTable() {
  return (
    <section className="b2b-specifications">
      <h2>Technical Specifications</h2>

      <table className="b2b-specifications-table">
        <tbody>
          {specifications.map((spec) => (
            <tr key={spec.name}>
              <td>{spec.name}</td>
              <td>{spec.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default B2BSpecificationTable;