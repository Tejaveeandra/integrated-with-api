import React, { useState, useCallback, useRef } from "react";
import { Formik, Form } from "formik";
import { useLocation } from "react-router-dom";
import clgActualSaleValidationSchema from "../../components/CollegSaleFormComponents/CollegeActualSaleValidationSchema";

import styles from "./CollegeSaleForm.module.css";

import ApplicationSaleDetails from "../../components/CollegSaleFormComponents/ApplicationDetails/ApplicationSaleDetails";
import PersonalInformation from "../../components/CollegSaleFormComponents/PersonalInformation/PersonalInformation";
import ParentInformation from "../../components/CollegSaleFormComponents/ParentInformation/ParentInformation";
import OrientationInformation from "../../components/CollegSaleFormComponents/OrientationInformation/OrientaionInformation";
import AddressInformation from "../../components/CollegSaleFormComponents/AddressInformation/AddressInformation";
import ConcessionInformation from "../../components/CollegSaleFormComponents/ConcessionInformation/ConcessionInformation";
import ExtraConcession from "../../components/CollegSaleFormComponents/ExtraConcession/ExtraConcession";
import AcademicInformation from "../../components/CollegSaleFormComponents/AcademicInformation/AcademicInformation";
import PaymentPopup from "../../widgets/PaymentPopup/whole-payment-popup/PaymentPopup.jsx";

import leftArrowBlueColor from "../../assets/leftArrowBlueColor";
import applicationSaleicon from "../../assets/applicationSaleicon";
import Button from "../../widgets/Button/Button";
import Popup from "../../widgets/Popup/Popup";

const CollegeSalePage = () => {
  const location = useLocation();
  const applicationData = location.state?.applicationData;
  const [joiningClass, setJoiningClass] = useState("");
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [formValues, setFormValues] = useState(null);
  const [academicFormValues, setAcademicFormValues] = useState(null);
  
  // State to store data from ApplicationSaleDetails
  const [applicationDetailsData, setApplicationDetailsData] = useState(null);
  
  // Ref to store formik instance for stable callback
  const formikRef = useRef(null);

  // All form fields initial values
  const initialValues = {
    firstName: "",
    surName: "",
    gender: "",
    aaparNo: "",
    dob: "",
    aadharCardNo: "",
    quotaAdmissionReferredBy: "",
    employeeId: "",
    admissionType: "",

    // Parent Information
    fatherName: "",
    mobileNumber: "",
    email: "",
    sector: "",
    occupation: "",
    other: "",
    motherName: "",

    // Orientation
    academicYear: "",
    academicYearId: "",
    branchName: "",
    branchId: "",
    branchType: "",
    orientationName: "",
    orientationId: "",
    city: "",
    cityId: "",
    campusName: "",
    campusId: "",
    joiningClass: "",
    classId: "",
    joiningClassId: "",
    studentType: "",
    studentTypeId: "",

    // Academic
    hallTicketNo: "",
    schoolState: "",
    schoolDistrict: "",
    schoolType: "",
    schoolName: "",
    tenthHallTicketNo: "",
    interFirstYearHallTicketNo: "",
    interHallTicketNo: "",
    clgState: "",
    clgDistrict: "",
    clgType: "",
    collegeName: "",
    scoreAppNo: "",
    scoreMarks: "",
    foodType: "",
    bloodGroup: "",
    caste: "",
    religion: "",

    // Address
    doorNo: "",
    streetName: "",
    landmark: "",
    area: "",
    pincode: "",
    state: "",
    district: "",
    mandal: "",
    cityAddress: "",
    gpin: "",

    // Concession
    firstYearConcession: "",
    secondYearConcession: "",
    referredBy: "",
    description: "",
    authorizedBy: "",
    concessionReason: "",

    siblings: []
  };

  // API Call Function (Will replace placeholder)
  const handleSubmitAPI = async (values) => {
    console.log("📤 Final Submit API Payload:", values);

    // TODO: Replace this with your actual POST API call
    alert("API submitted successfully!");
  };

  // Stable callback that uses ref to access formik
  const handleDataLoaded = useCallback((data) => {
    setApplicationDetailsData((prevData) => {
      // Only update if data actually changed
      if (prevData && JSON.stringify(prevData) === JSON.stringify(data)) {
        return prevData;
      }
      return data;
    });
    // Pre-populate Formik values if not already set
    if (formikRef.current) {
      if (data.academicYear && !formikRef.current.values.academicYear) {
        formikRef.current.setFieldValue("academicYear", data.academicYear);
      }
      if (data.campusName && !formikRef.current.values.campusName) {
        formikRef.current.setFieldValue("campusName", data.campusName);
      }
    }
  }, []);

  return (
    <>
    <Formik
      initialValues={initialValues}
      validationSchema={clgActualSaleValidationSchema()}
      onSubmit={(values) => {
        // Popup YES triggers actual POST
        handleSubmitAPI(values);
      }}
    >
      {(formik) => {
        // Store formik instance in ref
        formikRef.current = formik;

        return (
          <Form className={styles.clgSalePageWrapper}>
            <ApplicationSaleDetails 
              saleName={"Sale"}
              onDataLoaded={handleDataLoaded}
            />

          <div className={styles.clgAppSaleFormMiddleSection}>
            <PersonalInformation />
            <ParentInformation />
            <OrientationInformation
              initialAcademicYear={applicationDetailsData?.academicYear}
              initialAcademicYearId={applicationDetailsData?.academicYearId}
              initialCampusName={applicationDetailsData?.campusName}
              initialCampusId={applicationDetailsData?.campusId}
            />
            <AcademicInformation joiningClass={formik.values.joiningClass} />
            <AddressInformation />
            <ConcessionInformation />
            <ExtraConcession />
          </div>

          <div className={styles.clgAppSaleButtons}>
            <Button
              buttonname={"Back"}
              variant={"secondaryWithExtraPadding"}
              lefticon={leftArrowBlueColor}
              type="button"
            />

            {/* Application Sale Trigger */}
            <Button
              buttonname={"Application Sale"}
              variant={"primary"}
              lefticon={applicationSaleicon}
              type="button"
              onClick={() => {
                // Store all form values
                const values = formik.values;
                
                // Separate concession data (collegeFormData)
                const concessionData = {
                  firstYearConcession: values.firstYearConcession || "",
                  secondYearConcession: values.secondYearConcession || "",
                  referredBy: values.referredBy || "",
                  description: values.description || "",
                  authorizedBy: values.authorizedBy || "",
                  concessionReason: values.concessionReason || "",
                };
                
                // Separate academic/orientation data (collegeAcademicFormData)
                // Include both labels (for display) and IDs (for backend)
                const academicData = {
                  // Labels (for display/logging)
                  academicYear: values.academicYear || "",
                  branchName: values.branchName || "",
                  branchType: values.branchType || "",
                  orientationName: values.orientationName || "",
                  city: values.city || "",
                  joiningClass: values.joiningClass || "",
                  // IDs (for backend submission)
                  academicYearId: values.academicYearId || 0,
                  joiningClassId: values.joiningClassId || values.classId || 0,
                  branchId: values.branchId || values.campusId || 0,
                  studentTypeId: values.studentTypeId || 0,
                  cityId: values.cityId || 0,
                  orientationId: values.orientationId || 0,
                  courseNameId: values.orientationId || 0,
                };
                
                // Store all form data for college application sale
                setFormValues(values);
                setAcademicFormValues(academicData);
                
                // Open payment popup (validation will be handled in the popup if needed)
                setShowPaymentPopup(true);
              }}
            />
          </div>

          {/* POPUP */}
          <Popup
            isOpen={isPopupOpen}
            onClose={() => setIsPopupOpen(false)}
            onConfirm={() => {
              setIsPopupOpen(false);
              formik.handleSubmit(); // triggers POST API
            }}
          />
          </Form>
        );
      }}
    </Formik>

    {/* Payment Popup */}
    {showPaymentPopup && (
      <PaymentPopup
        onClose={() => setShowPaymentPopup(false)}
        title="Complete Application Sale & Confirmation"
        formData={formValues || {}}
        siblings={formValues?.siblings || []}
        detailsObject={applicationData}
        type="college"
        collegeFormData={formValues}
        collegeAcademicFormData={academicFormValues}
        saleType="regular"
      />
    )}
    </>
  );
};

export default CollegeSalePage;
