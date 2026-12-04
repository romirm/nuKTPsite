import React from "react";
import { ref, get, child } from "../../../localPortal/database";
import Swal from "sweetalert2";
import "../portal.css";
import "../portal-world.css";
import "../../../styles/terminal-theme.css";

class GoogleRedirect extends React.Component<{firebase:any,provider:any,database:any},{}> {
  willRefresh:boolean;
  constructor(props:{firebase:any,provider:any,database:any}) {
    super(props);
    this.willRefresh = false;
  }

  render() {
    return <h1 id="loadingtext">Loading...</h1>;
  }

  componentDidMount() {
    this.props.firebase.auth().onAuthStateChanged(async (user:any) => {
      if(this.willRefresh) {
        return;
      }
      if (user) {
        const userEmail = typeof user.email === "string" ? user.email : "";
        if (!userEmail.includes("northwestern.edu")) {
          this.willRefresh = true;
          this.props.firebase.auth().signOut();
          Swal.fire({
            icon: "error",
            title: "Login from non-northwestern email",
            text: "Retry the signup with your northwestern email",
          }).then(() => {
            window.location.href = "/signup";
          });
          return;

        }
        document.getElementById("loadingtext")!.innerHTML =
          "Fetching user info...";
        const dbref = ref(this.props.database);
        get(child(dbref, "users/" + user.uid))
          .then((snapshot) => {
            if (!snapshot.exists()) {
              this.props.firebase.auth().signOut();
              Swal.fire({
                icon: "error",
                title: "Account not in system",
                text: "We could not find your user profile. If this seems wrong, contact ktpnorthwesterntech@gmail.com.",
              }).then(() => {
                window.location.href = "/signup";
              });
              return;
            }

            const data = snapshot.val();
            const isAllowed = data?.allowed === true || data?.authorized === true;

            if (isAllowed) {
              if (data.signed_up===true) {
                document.getElementById("loadingtext")!.innerHTML =
                  "Redirecting to member page...";
                window.location.href = "/member";
              } else {
                sessionStorage.setItem("fullName", user.displayName || "");
                sessionStorage.setItem("emailAddress", userEmail);
                sessionStorage.setItem("photoURL", user.photoURL || "");
                window.location.href = "/newuser";
              }
            } else {
              this.props.firebase.auth().signOut();
              Swal.fire({
                icon: "error",
                title: "Account not in system",
                text: "Access to the KTP Brother portal is given to pledges, brothers, and alumni. Your account was not found in the system, if you belive this is an error, contact ktpnorthwesterntech@gmail.com.",
              }).then(() => {
                window.location.href = "/";
              });
            }
          })
          .catch((err) => {
            if (String(err).includes("Permission")) {
              this.props.firebase.auth().signOut();
              Swal.fire({
                icon: "error",
                title: "Account not in system",
                text: "Access to the KTP Brother portal is given to pledges, brothers, and alumni. Your account was not found in the system, if you belive this is an error, contact ktpnorthwesterntech@gmail.com.",
              }).then(() => {
                window.location.href = "/";
              });
            }
          });
      } else {
        document.getElementById("loadingtext")!.innerHTML =
          "Redirecting to Google login...";
        this.props.firebase.auth().signInWithRedirect(this.props.provider);
      }
    });
  }
}

export default GoogleRedirect;
