import styled, { keyframes } from "styled-components";
import ApplicationCard from "./ApplicationCard.jsx";

const rise = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 18px;
`;

const Cell = styled.div`
  animation: ${rise} 0.4s ease both;
  animation-delay: ${({ $i }) => $i * 55}ms;
`;

export default function ApplicationGrid({ applications, envId, onSelectApp }) {
  return (
    <Grid>
      {applications.map((app, i) => (
        // Re-key on env so cards re-animate when the environment switches.
        <Cell key={`${app.id}-${envId}`} $i={i}>
          <ApplicationCard app={app} envId={envId} onSelect={onSelectApp} />
        </Cell>
      ))}
    </Grid>
  );
}
