import { Outlet, useNavigate } from "react-router";
import { useMember } from "../../hooks/useMember";
import SignInSheet from "./SignInSheet";

/** Route wrapper for pages that change things: visitors see the page behind a sign-in prompt, but can't use it. */
export default function RequireMember() {
  const { person, loading } = useMember();
  const navigate = useNavigate();

  if (person) return <Outlet />;
  return (
    <>
      <div inert>
        <Outlet />
      </div>
      <SignInSheet open={!loading} onClose={() => navigate("/movies", { replace: true })} />
    </>
  );
}
