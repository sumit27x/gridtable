"use client";

import { FaUser, FaEnvelope, FaPhone, FaBirthdayCake, FaMapMarkerAlt, FaIdBadge, FaUserClock } from "react-icons/fa";

export default function MobileCards({ rows }) {

  if (!rows || rows.length === 0) {
    return (
      <p className="h-100 w-100 flex items-center justify-center">
        Loading...
      </p>
    );
  }

  const getAgeColor = (age) => {
    if (age >= 50) return "red";
    return "green";
  };

  return (
    <div className="cardContainer">

      {rows.map((row) => (
        <div className="card" key={row.id}>

          <div className="tableRow">
            <div className="left">
              <FaIdBadge className="w-[15px] h-[15px]" /> ID
            </div>
            <div className="right">{row.id}</div>
          </div>

          <div className="tableRow">
            <div className="left">
              <FaUser className="w-[15px] h-[15px]" /> NAME
            </div>
            <div className="right">{row.UserName}</div>
          </div>

          <div className="tableRow">
            <div className="left">
              <FaEnvelope className="w-[15px] h-[15px]" /> EMAIL
            </div>
            <div className="right">{row.Email}</div>
          </div>

          <div className="tableRow">
            <div className="left">
              <FaPhone className="w-[15px] h-[15px]" /> CONTACT
            </div>
            <div className="right">{row.Contact}</div>
          </div>

          <div className="tableRow">
            <div className="left">
              <FaBirthdayCake className="w-[15px] h-[15px]" /> DOB
            </div>

            <div className="right">
              {row.DOB
                ? new Date(row.DOB).toLocaleDateString()
                : "-"}
            </div>
          </div>

          <div className="tableRow">
            <div className="left">
              <FaUserClock className="w-[15px] h-[15px]" /> AGE
            </div>

            <div
              className="right"
              style={{ color: getAgeColor(row.Age) }}
            >
              {row.Age}
            </div>
          </div>

          <div className="tableRow">
            <div className="left">
              <FaMapMarkerAlt className="w-[15px] h-[15px]" /> LOCATION
            </div>
            <div className="right">{row.Location}</div>
          </div>

        </div>
      ))}

    </div>
  );
}