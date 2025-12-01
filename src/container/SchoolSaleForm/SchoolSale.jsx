import React, { useState } from "react";
import { Formik, Form } from "formik";
import { useLocation, useNavigate } from "react-router-dom";

import styles from "./SchoolSale.module.css";

import ApplicationSaleDetails from "../../components/CollegSaleFormComponents/ApplicationDetails/ApplicationSaleDetails";
import Button from "../../widgets/Button/Button";
import leftArrowBlueColor from "../../assets/leftArrowBlueColor";
import applicationSaleicon from "../../assets/applicationSaleicon";
import rightArrowBlueColor from "../../assets/rightArrowBlueColor";
import PaymentPopup from "../../widgets/PaymentPopup/whole-payment-popup/PaymentPopup.jsx";
import { submitSchoolApplicationSaleOnly, mapSchoolApplicationSaleOnlyToPayload } from "../../hooks/school-apis/SchoolSubmissionApi";

import PersonalInformationForSchool from "../../components/CollegSaleFormComponents/PersonalInformation/PersnoalInformationForSchool";
import ParentInformationForSchool from "../../components/CollegSaleFormComponents/ParentInformation/ParentInformationForSchool";
import OrientationInformationForSchool from "../../components/CollegSaleFormComponents/OrientationInformation/OrientationInformationForSchool";
import AddressInformation from "../../components/CollegSaleFormComponents/AddressInformation/AddressInformation";

// ---------------------------------------
// 🟦 Initial Values for School Flow
// ---------------------------------------
const initialValues = {
  // Personal Information
  firstName: "",
  surName: "",
  gender: "",
  genderId: null, // Backend ID for gender
  aaparNo: "",
  dob: "",
  aadharCardNo: "",
  quotaAdmissionReferredBy: "",
  quotaId: null, // Backend ID for quota
  employeeId: "",
  admissionType: "",
  appTypeId: null, // Backend ID for admission type
  proReceiptNo:"",

  // Parent Info
  fatherName: "",
  fatherMobile: "",

  // Orientation
  academicYear: "",
  academicYearId: null, // Backend ID for academic year
  branchName: "", // Display name for branch/campus
  campusId: null, // Backend ID for campus/branch
  branchId: null, // Backend ID for branch (same as campusId)
  branchType: "",
  city: "",
  cityId: null, // Backend ID for city
  joiningClass: "",
  classId: null, // Backend ID for class
  joiningClassId: null, // Backend ID for joining class (same as classId)
  orientationName: "",
  orientationId: null, // Backend ID for orientation
  studentType: "",
  studentTypeId: null, // Backend ID for student type
  orientationFee: "",

  // Address
  doorNo: "",
  streetName: "",
  landmark: "",
  area: "",
  pincode: "",
  state: "",
  stateId: null, // Backend ID for state
  district: "",
  districtId: null, // Backend ID for district
  mandal: "",
  mandalId: null, // Backend ID for mandal
  cityAddress: "",
  gpin: "",
};

const SchoolSale = () => {
  const location = useLocation();
  const [applicationDetailsData, setApplicationDetailsData] = useState(null);
  const navigate = useNavigate();
  const applicationData = location.state?.applicationData;
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [formValues, setFormValues] = useState(initialValues);
  
  // For school sale "Proceed to Sale" button, use "regular" sale type to show "Finish Sale" button
  const saleType = "regular";

  const handleProceedToSale = (formik) => {
    // Log all form values including IDs before submission
    console.log("📋 ===== SCHOOL SALE FORM VALUES (Before Submission) =====");
    console.log("Orientation IDs:", {
      academicYearId: formik.values.academicYearId,
      branchId: formik.values.branchId,
      campusId: formik.values.campusId,
      classId: formik.values.classId,
      joiningClassId: formik.values.joiningClassId,
      orientationId: formik.values.orientationId,
      studentTypeId: formik.values.studentTypeId,
      cityId: formik.values.cityId,
    });
    console.log("Orientation Labels:", {
      academicYear: formik.values.academicYear,
      branchName: formik.values.branchName,
      joiningClass: formik.values.joiningClass,
      orientationName: formik.values.orientationName,
      studentType: formik.values.studentType,
      city: formik.values.city,
    });
    console.log("Address IDs:", {
      stateId: formik.values.stateId,
      districtId: formik.values.districtId,
      mandalId: formik.values.mandalId,
    });
    console.log("========================================================");
    console.log("📦 Full Formik Values Object:", formik.values);
    console.log("📦 Formik Values Keys:", Object.keys(formik.values));
    
    // Store current form values (make sure we're getting the latest values)
    const currentValues = { ...formik.values };
    console.log("📦 Storing formValues:", currentValues);
    setFormValues(currentValues);
    
    // Validate form before opening popup
    formik.validateForm().then((errors) => {
      if (Object.keys(errors).length === 0) {
        setShowPaymentPopup(true);
      } else {
        // Mark all fields as touched to show errors
        formik.setTouched(
          Object.keys(formik.values).reduce(
            (acc, key) => ({ ...acc, [key]: true }),
            {}
          )
        );
      }
    });
  };

  const handleSaleAndConform = async (formik) => {
    // Store current form values (make sure we're getting the latest values)
    const currentValues = JSON.parse(JSON.stringify(formik.values));
    setFormValues(currentValues);
    
    // Validate form before submitting
    formik.validateForm().then(async (errors) => {
      if (Object.keys(errors).length === 0) {
        try {
          console.log("📋 ===== SCHOOL SALE & CONFIRM - SUBMITTING DATA =====");
          console.log("Form Values:", currentValues);
          console.log("Application Data:", applicationData);
          
          // Map form data to payload structure
          const payload = mapSchoolApplicationSaleOnlyToPayload(
            currentValues,
            applicationData
          );
          
          console.log("📤 Submitting to: /student-admissions-sale/create/sale/only");
          console.log("📦 Payload:", JSON.stringify(payload, null, 2));
          
          // Submit to API
          const response = await submitSchoolApplicationSaleOnly(payload);
          
          console.log("✅ Success! Response:", response);
          
          // Navigate to confirmation page after successful submission
          navigate('/school-application-confirmation', {
            state: {
              applicationData: applicationData,
              formData: currentValues
            }
          });
          
        } catch (error) {
          console.error("❌ Error submitting sale & confirm:", error);
          alert("Error submitting sale & confirm. Please check console for details.");
        }
      } else {
        // Mark all fields as touched to show errors
        formik.setTouched(
          Object.keys(formik.values).reduce(
            (acc, key) => ({ ...acc, [key]: true }),
            {}
          )
        );
      }
    });
  };

  const handleClosePayment = () => {
    setShowPaymentPopup(false);
  };

  return (
    <>
    <Formik
      initialValues={initialValues}
      onSubmit={(values) => {
        console.log("📤 School Sale Submit:", values);
        alert("School Sale Submitted!");
      }}
    >
      {(formik) => (
        <Form className={styles.clgSalePageWrapper}>
          {/* -- APPLICATION DETAILS -- */}
          <ApplicationSaleDetails 
            saleName={"Sale"}
            onDataLoaded={(data) => {
              console.log("🏫 SchoolSale - ApplicationSaleDetails data loaded:", data);
              setApplicationDetailsData(data);
              
              // Always set IDs if they exist in the API response (for backend submission)
              if (data.academicYear) {
                console.log("✅ Setting academicYear in Formik:", data.academicYear);
                formik.setFieldValue("academicYear", data.academicYear);
              }
              if (data.academicYearId !== null && data.academicYearId !== undefined) {
                console.log("✅ Setting academicYearId in Formik (for backend):", data.academicYearId);
                formik.setFieldValue("academicYearId", data.academicYearId);
              } else {
                console.warn("⚠️ academicYearId is null/undefined - check API response");
              }
              
              if (data.campusName) {
                console.log("✅ Setting branchName in Formik:", data.campusName);
                formik.setFieldValue("branchName", data.campusName);
              }
              if (data.campusId !== null && data.campusId !== undefined) {
                console.log("✅ Setting campusId in Formik (for backend):", data.campusId);
                formik.setFieldValue("campusId", data.campusId);
              } else {
                console.warn("⚠️ campusId is null/undefined - check API response");
              }
              
              // Log final Formik values to verify IDs are stored
              console.log("📋 Formik values after setting IDs:", {
                academicYear: formik.values.academicYear,
                academicYearId: formik.values.academicYearId,
                branchName: formik.values.branchName,
                campusId: formik.values.campusId
              });
            }}
          />

          {/* -- ALL MIDDLE COMPONENTS -- */}
          <div className={styles.clgAppSaleFormMiddleSection}>
            <PersonalInformationForSchool />
            <ParentInformationForSchool />
            <OrientationInformationForSchool
              initialAcademicYear={applicationDetailsData?.academicYear}
              initialAcademicYearId={applicationDetailsData?.academicYearId}
              initialCampusName={applicationDetailsData?.campusName}
              initialCampusId={applicationDetailsData?.campusId}
              initialCityName={applicationDetailsData?.cityName}
              initialCityId={applicationDetailsData?.cityId}
            />
            <AddressInformation />
          </div>

          {/* -- BUTTONS -- */}
          <div className={styles.clgAppSaleButtons}>
            <Button
              buttonname={"Proceed to Sale"}
              variant={"secondaryWithExtraPadding"}
              righticon={rightArrowBlueColor}
              type="button"
                onClick={() => handleProceedToSale(formik)}
            />

            <Button
              buttonname={"Sale & Conform"}
              variant={"primary"}
              type="button"
              lefticon={applicationSaleicon}
              onClick={() => handleSaleAndConform(formik)}
            />
          </div>
        </Form>
      )}
    </Formik>

      {/* Payment Popup */}
      {showPaymentPopup && (
        <PaymentPopup
          onClose={handleClosePayment}
          title="Complete Application Sale & Confirmation"
          formData={formValues}
          schoolFormData={formValues}
          siblings={[]}
          detailsObject={applicationData}
          type="school"
          saleType={saleType}
        />
      )}
      {/* Debug: Log formValues when popup opens */}
      {showPaymentPopup && console.log("🔍 PaymentPopup opened with formValues:", formValues)}
    </>
  );
};

export default SchoolSale;
