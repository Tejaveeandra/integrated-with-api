import React, {useState, useEffect, useMemo} from "react";
import { useFormikContext } from "formik";
import styles from "./AddressInformation.module.css";

import {
  addressInformationFields,
  addressInformationFieldsLayout
} from "./addressInformationFields";

import { renderField } from "../../../utils/renderField";

import {
  useGetPincode,
  useGetMandalsByDistrict,
  useGetCityByDistrict,
} from "../../../queires/saleApis/clgSaleApis";
import {toTitleCase} from "../../../utils/toTitleCase";

const AddressInformation = () => {
  const { values, setFieldValue } = useFormikContext();
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);

  /* -------------------------
      API CALL - PINCODE
  ------------------------- */
  const { data: pincodeData } = useGetPincode(values.pincode || "");

  /* -----------------------------------------------------
      HANDLE PINCODE RESPONSE CORRECTLY (IMPORTANT)
  ------------------------------------------------------ */
  useEffect(() => {
    // pincode must be 6 digits + API must have returned data
    if (values.pincode && values.pincode.length === 6 && pincodeData) {
      console.log("USE EFFECT: pincodeData →", pincodeData);

      // Set state and district names
      setFieldValue("state", pincodeData.stateName || "");
      setFieldValue("district", pincodeData.districtName || "");
      
      // Store IDs
      if (pincodeData.stateId) {
        setFieldValue("stateId", pincodeData.stateId);
      }
      if (pincodeData.districtId) {
        setFieldValue("districtId", pincodeData.districtId);
        setSelectedDistrictId(pincodeData.districtId);
      }
    } else if (!values.pincode || values.pincode.length !== 6) {
      // Reset when pincode removed or < 6 digits
      setFieldValue("state", "");
      setFieldValue("district", "");
      setFieldValue("mandal", "");
      setFieldValue("city", "");
      setFieldValue("stateId", "");
      setFieldValue("districtId", "");
      setFieldValue("mandalId", "");
      setFieldValue("cityId", "");
      setSelectedDistrictId(null);
    }
  }, [pincodeData, values.pincode, setFieldValue]);

  console.log("District Id: ", selectedDistrictId);

  /* -------------------------
      FETCH MANDALS & CITY
  ------------------------- */
  const { data: mandalRaw = [] } = useGetMandalsByDistrict(selectedDistrictId);
  console.log("Mandals: ",mandalRaw)
  const { data: cityRaw = [] } = useGetCityByDistrict(selectedDistrictId);

  /* -------------------------
      OPTIONS
  ------------------------- */
  const mandalOptions = useMemo(
    () => mandalRaw.map((m) => toTitleCase(m.name ?? "")),
    [mandalRaw]
  );

  const cityOptions = useMemo(
    () => cityRaw.map((c) => toTitleCase(c.name ?? "")),
    [cityRaw]
  );

  // Create maps for ID lookup
  const mandalNameToId = useMemo(() => {
    const map = new Map();
    mandalRaw.forEach((m) => {
      if (m.name && m.id) {
        map.set(toTitleCase(m.name), m.id);
      }
    });
    return map;
  }, [mandalRaw]);

  const cityNameToId = useMemo(() => {
    const map = new Map();
    cityRaw.forEach((c) => {
      if (c.name && c.id) {
        map.set(toTitleCase(c.name), c.id);
      }
    });
    return map;
  }, [cityRaw]);

  // Sync IDs when labels are present but IDs are missing (for pre-populated data)
  useEffect(() => {
    // Sync stateId if state is present but stateId is missing
    if (values.state && (!values.stateId || values.stateId === 0)) {
      // Try to find state ID from pincode data if available
      if (pincodeData?.stateId) {
        setFieldValue("stateId", pincodeData.stateId);
      }
    }
    
    // Sync districtId if district is present but districtId is missing
    if (values.district && (!values.districtId || values.districtId === 0)) {
      // Try to find district ID from pincode data if available
      if (pincodeData?.districtId) {
        setFieldValue("districtId", pincodeData.districtId);
        setSelectedDistrictId(pincodeData.districtId);
      }
    }
    
    // Sync mandalId if mandal is present but mandalId is missing
    if (values.mandal && (!values.mandalId || values.mandalId === 0)) {
      const mandalIdValue = mandalNameToId.get(toTitleCase(values.mandal));
      if (mandalIdValue) {
        setFieldValue("mandalId", mandalIdValue);
      }
    }
    
    // Sync cityId if city is present but cityId is missing
    if (values.city && (!values.cityId || values.cityId === 0)) {
      const cityIdValue = cityNameToId.get(toTitleCase(values.city));
      if (cityIdValue) {
        setFieldValue("cityId", cityIdValue);
      }
    }
  }, [values.state, values.district, values.mandal, values.city, values.stateId, values.districtId, values.mandalId, values.cityId, pincodeData, mandalNameToId, cityNameToId, setFieldValue]);

  /* -------------------------
      FIELD MAP
  ------------------------- */
  const fieldMap = useMemo(() => {
    const map = {};

    addressInformationFields.forEach((f) => {
      map[f.name] = { ...f };

      if (f.name === "mandal") map[f.name].options = mandalOptions;
      if (f.name === "city") map[f.name].options = cityOptions;
    });

    return map;
  }, [mandalOptions, cityOptions]);

  return (
    <div className={styles.clgAppSaleAddressInfoWrapper}>
      <div className={styles.clgAppSaleAddressInfoTop}>
        <p className={styles.clgAppSaleAddressHeading}>Address Information</p>
        <div className={styles.clgAppSalePersonalInfoSeperationLine}></div>
      </div>

      <div className={styles.clgAppSaleAddressInfoBottom}>
        {addressInformationFieldsLayout.map((row) => (
          <div key={row.id} className={styles.clgAppSalerow}>
            {row.fields.map((fname) => {
              if (!fname) return null;
              return (
                <div key={fname} className={styles.clgAppSaleFieldCell}>
                  {renderField(fname, fieldMap, {
                    value: values[fname] ?? "",
                    onChange: (e) => {
                      const selectedValue = e.target.value;
                      console.log(`🔄 Address Field ${fname} changed to:`, selectedValue);
                      setFieldValue(fname, selectedValue);
                      
                      // Store IDs when dropdowns are selected
                      if (fname === "mandal" && mandalNameToId.has(selectedValue)) {
                        const id = mandalNameToId.get(selectedValue);
                        console.log(`✅ Storing mandalId: ${id}`);
                        setFieldValue("mandalId", id);
                      } else if (fname === "city" && cityNameToId.has(selectedValue)) {
                        const id = cityNameToId.get(selectedValue);
                        console.log(`✅ Storing cityId: ${id}`);
                        setFieldValue("cityId", id);
                      }
                    },
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AddressInformation;
