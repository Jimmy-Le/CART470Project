import { useEffect, useState } from "react";
import dropDownIcon from "../../assets/dropDownIcon.svg";
import placeholderIcon from "../../assets/placeholderIcon.png";
import communitiesIcon from "../../assets/communities.png";
import pathsIcon from "../../assets/paths.png";
import threatsIcon from "../../assets/threats.png";

function IslandFolioConnections({
  connectionName,
  connectionDescription,
  connectionCategory,
}) {
  const [isOpen, setIsOpen] = useState(false);

  //arrow icon rotation
  let arrowRotation = "rotate(0deg)";

  if (isOpen) {
    arrowRotation = "rotate(180deg)";
  }

  let connectionIcon = placeholderIcon;

  switch (connectionCategory) {
    case "Paths": {
      connectionIcon = pathsIcon;
      break;
    }
    case "Communities": {
      connectionIcon = communitiesIcon;
      break;
    }
    case "Threat": {
      connectionIcon = threatsIcon;
      break;
    }
    default: {
      connectionIcon = placeholderIcon;
    }
  }

  // Put HTML in here. Whatever is in here will render on screen when the component is called.
  // Variables are called using {variable_name}
  return (
    <div>
      <button
        className="relative flex w-full items-center justify-center"
        onClick={() => setIsOpen(!isOpen)}
      >
        <img className="absolute left-0 w-6" src={connectionIcon}></img>
        <h3 className="w-8/10 ml-5 text-left">{connectionName}</h3>
        <img
          className="absolute right-0"
          src={dropDownIcon}
          alt=""
          style={{ transform: arrowRotation, transition: "transform 0.2s" }}
        />
      </button>
      <hr></hr>
      {isOpen && <p className="pt-2 text-sm">{connectionDescription}</p>}{" "}
      {/* Only show the text if isOpen is true */}
    </div>
  );
}
// Export using the same name as the Function name.
export default IslandFolioConnections;
