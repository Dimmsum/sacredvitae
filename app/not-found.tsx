import Link from "next/link";
export default function NotFound() {
  return <main className="wrap section center"><h1 className="h1">This page <em>wandered off.</em></h1><Link className="btn" href="/">Back home</Link></main>;
}
