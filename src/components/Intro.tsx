import { personal } from '../data/content';

export default function Intro() {
  return (
    <div className="intro">
      <h1 className="name">{personal.name}</h1>
      <p className="role">{personal.role}</p>
    </div>
  );
}
