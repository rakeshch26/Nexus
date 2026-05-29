import styled, { useTheme } from "styled-components";
import StatusBadge from "./StatusBadge.jsx";

const Card = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;

  /* Environment-coded accent rail down the left edge. */
  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: ${({ $envColor }) => $envColor};
    opacity: 0.85;
  }

  &:hover {
    transform: translateY(-3px);
    border-color: ${({ theme }) => theme.colors.borderStrong};
    background: ${({ theme }) => theme.colors.cardHover};
  }
`;

const Head = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Glyph = styled.span`
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ $envColor }) => `${$envColor}1c`};
  color: ${({ $envColor }) => $envColor};
  font-size: 18px;
`;

const Name = styled.h3`
  margin: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.text};
`;

const Owner = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10.5px;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const Desc = styled.p`
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textDim};
`;

const Url = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  align-self: flex-start;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: none;
  border-bottom: 1px dashed ${({ theme }) => theme.colors.accentDim};
  padding-bottom: 1px;

  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;

const Meta = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px 12px;
  margin: 2px 0 0;
  padding-top: 14px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const Key = styled.dt`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const Val = styled.dd`
  margin: 0;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
`;

export default function ApplicationCard({ app, envId, onSelect }) {
  const theme = useTheme();
  const snap = app.environments[envId];
  const envColor = theme.env[envId] ?? theme.colors.accent;

  return (
    <Card $envColor={envColor} onClick={() => onSelect?.(app)}>
      <Head>
        <TitleRow>
          <Glyph $envColor={envColor}>{app.glyph}</Glyph>
          <div>
            <Name>{app.name}</Name>
            <Owner>{app.owner}</Owner>
          </div>
        </TitleRow>
        <StatusBadge status={snap.status} />
      </Head>

      <Desc>{app.description}</Desc>

      <Url href={`https://${snap.url}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
        {snap.url} ↗
      </Url>

      <Meta>
        <Cell>
          <Key>Version</Key>
          <Val>{snap.version}</Val>
        </Cell>
        <Cell>
          <Key>Region</Key>
          <Val>{snap.region}</Val>
        </Cell>
        <Cell>
          <Key>Uptime</Key>
          <Val>{snap.uptime}</Val>
        </Cell>
        <Cell>
          <Key>Deployed</Key>
          <Val>{snap.deployedAt}</Val>
        </Cell>
      </Meta>
    </Card>
  );
}
